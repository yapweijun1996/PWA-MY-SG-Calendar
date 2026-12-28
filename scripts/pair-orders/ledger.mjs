// Local checkout rehearsal. No processor credentials, payment instruments or customer profiles.
import { createHash, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import offer from '../../app/src/personal/pairOffer.json' with { type: 'json' };

const day = 86400000;
const timeout = 60000 * offer.paymentMinutes;
const outcomes = ['paid', 'declined', 'cancelled', 'refunded'];
export class OrderError extends Error {}
function requireOrder(ok, reason = 'invalid') {
  if (!ok) throw new OrderError(reason);
}
const digest = (code) => {
  requireOrder(typeof code === 'string' && /^[0-9a-f]{32}$/.test(code));
  return createHash('sha256').update(code).digest('hex');
};
const reference = () => 'TEST-' + randomUUID();
const sameEvent = (a, b) =>
  ['event', 'reference', 'currency', 'amount', 'outcome'].every((k) => a[k] === b[k]);

export function ledger(file, now = Date.now) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 3000;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS orders (
      reference TEXT PRIMARY KEY, access TEXT UNIQUE NOT NULL,
      sku TEXT NOT NULL, terms TEXT NOT NULL, currency TEXT NOT NULL, amount INTEGER NOT NULL,
      created INTEGER NOT NULL, paid INTEGER, delivered INTEGER, refunded INTEGER,
      state TEXT NOT NULL CHECK(state IN ('pending','paid','declined','cancelled','refunded','expired'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS processor (
      event TEXT PRIMARY KEY, reference TEXT NOT NULL REFERENCES orders(reference) ON DELETE CASCADE,
      currency TEXT NOT NULL, amount INTEGER NOT NULL, outcome TEXT NOT NULL,
      recorded INTEGER NOT NULL, applied INTEGER,
      UNIQUE(reference,outcome)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS dispatches (
      reference TEXT PRIMARY KEY REFERENCES orders(reference) ON DELETE CASCADE,
      offered INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS cases (
      ticket TEXT PRIMARY KEY, reference TEXT NOT NULL REFERENCES orders(reference) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK(kind IN ('download', 'billing')), opened INTEGER NOT NULL, closed INTEGER
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS unresolved ON cases(reference) WHERE closed IS NULL;
    CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value INTEGER NOT NULL) STRICT;
    INSERT OR IGNORE INTO settings VALUES ('paused',0);
  `);
  const query = (sql) => db.prepare(sql);
  function tx(action) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const time = now();
      const result = action(time);
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  function find(code) {
    const order = query(`SELECT o.*, c.kind AS activeIssue FROM orders o
      LEFT JOIN cases c ON c.reference=o.reference AND c.closed IS NULL WHERE access=?`).get(digest(code));
    requireOrder(order, 'missing');
    return order;
  }
  const paused = () => Boolean(query("SELECT value FROM settings WHERE name='paused'").get().value);

  // The ledger only accepts notifications already present in the simulated provider's records.
  // Neither a browser redirect nor an unverified notification is evidence of payment.
  function reconcile(event, time) {
    const trusted = query('SELECT * FROM processor WHERE event=?').get(event.event);
    requireOrder(trusted && sameEvent(trusted, event), 'unverified');
    const order = query('SELECT * FROM orders WHERE reference=?').get(trusted.reference);
    requireOrder(
      order &&
        order.currency === trusted.currency &&
        order.amount === trusted.amount &&
        outcomes.includes(trusted.outcome),
      'mismatch',
    );
    if (trusted.applied !== null) return;
    const refund = trusted.outcome === 'refunded';
    requireOrder(refund ? order.state === 'paid' : order.state === 'pending', 'conflict');
    requireOrder(refund || trusted.recorded < order.created + timeout, 'expired');
    const paid = trusted.outcome === 'paid' ? trusted.recorded : order.paid;
    query('UPDATE orders SET state=?,paid=?,refunded=? WHERE reference=?').run(
      trusted.outcome,
      paid,
      refund ? trusted.recorded : null,
      order.reference,
    );
    query('UPDATE processor SET applied=? WHERE event=?').run(time, trusted.event);
  }

  function refresh(code, time) {
    const order = find(code);
    for (const event of query(
      'SELECT * FROM processor WHERE reference=? AND applied IS NULL ORDER BY rowid',
    ).all(order.reference)) {
      reconcile(event, time);
    }
    if (time >= order.created + timeout)
      query("UPDATE orders SET state='expired' WHERE reference=? AND state='pending'").run(order.reference);
    return find(code);
  }

  function receipt(order, time) {
    const {
      reference,
      sku,
      terms,
      amount,
      currency,
      state,
      created,
      paid,
      delivered,
      refunded,
      activeIssue,
    } = order;
    const accessUntil = paid === null ? null : paid + day * offer.claimDays;
    const refundUntil = paid === null ? null : paid + day * offer.refundDays;
    return {
      reference,
      sku,
      terms,
      amount,
      currency,
      created,
      paid,
      delivered,
      refunded,
      issue: activeIssue,
      state,
      paymentUntil: created + timeout,
      accessUntil,
      refundUntil,
      available: state === 'paid' && time < accessUntil,
      refundable: state === 'paid' && time < refundUntil,
    };
  }
  const status = (code) => tx((time) => receipt(refresh(code, time), time));
  function create({ code, currency, sku, terms, amount, agree }) {
    requireOrder(
      typeof currency === 'string' &&
        Object.hasOwn(offer.prices, currency) &&
        offer.prices[currency] === amount &&
        sku === offer.sku &&
        terms === offer.terms &&
        agree === true,
    );
    return tx((time) => {
      const access = digest(code);
      const prev = query('SELECT * FROM orders WHERE access=?').get(access);
      if (prev) {
        requireOrder(
          prev.sku === sku && prev.terms === terms && prev.amount === amount && prev.currency === currency,
          'conflict',
        );
        return receipt(refresh(code, time), time);
      }
      requireOrder(!paused(), 'paused');
      query(
        "INSERT INTO orders (reference,access,sku,terms,currency,amount,created,state) VALUES (?,?,?,?,?,?,?,'pending')",
      ).run(reference(), access, sku, terms, currency, amount, time);
      return receipt(find(code), time);
    });
  }
  function simulate(code, outcome, delayNotification = false) {
    requireOrder(outcomes.includes(outcome));
    // This fixture is only for the loopback server. Record the provider outcome independently
    // so a lost response or delayed callback can be reconciled without a second charge.
    const event = tx((time) => {
      const order = refresh(code, time);
      const prior = query('SELECT * FROM processor WHERE reference=? AND outcome=?').get(
        order.reference,
        outcome,
      );
      if (prior) return prior;
      if (outcome === 'refunded') requireOrder(receipt(order, time).refundable, 'conflict');
      else requireOrder(order.state === 'pending', 'conflict');
      if (outcome === 'paid') requireOrder(!paused(), 'paused');
      const id = randomUUID();
      query(
        'INSERT INTO processor(event,reference,currency,amount,outcome,recorded) VALUES (?,?,?,?,?,?)',
      ).run(id, order.reference, order.currency, order.amount, outcome, time);
      return query('SELECT * FROM processor WHERE event=?').get(id);
    });
    if (delayNotification) return;
    tx((time) => reconcile(event, time));
    return status(code);
  }
  function claim(code, received = false) {
    return tx((time) => {
      const order = refresh(code, time);
      requireOrder(receipt(order, time).available && order.sku === offer.sku, 'unavailable');
      if (received) {
        requireOrder(query('SELECT 1 FROM dispatches WHERE reference=?').get(order.reference), 'unavailable');
        query('UPDATE orders SET delivered=coalesce(delivered,?) WHERE reference=?').run(
          time,
          order.reference,
        );
      } else query('INSERT OR IGNORE INTO dispatches VALUES (?,?)').run(order.reference, time);
      return receipt(find(code), time);
    });
  }
  function issue(code, kind) {
    requireOrder(['download', 'billing'].includes(kind));
    return tx((time) => {
      const order = refresh(code, time);
      requireOrder(order.paid !== null, 'unavailable');
      if (order.activeIssue) {
        requireOrder(order.activeIssue === kind, 'conflict');
      } else
        query('INSERT INTO cases(ticket,reference,kind,opened) VALUES (?,?,?,?)').run(
          randomUUID(),
          order.reference,
          kind,
          time,
        );
      return receipt(find(code), time);
    });
  }
  // Local operator actions use the database directly. They have no browser routes.
  const admin = {
    pause: (stop) => {
      requireOrder(typeof stop === 'boolean');
      query("UPDATE settings SET value=? WHERE name='paused'").run(Number(stop));
    },
    resolve: (ticket) => {
      requireOrder(
        query('UPDATE cases SET closed=? WHERE ticket=? AND closed IS NULL').run(now(), ticket).changes === 1,
        'missing',
      );
    },
    notify: (event) => tx((time) => reconcile(event, time)),
    outstanding: () => query('SELECT * FROM processor WHERE applied IS NULL ORDER BY rowid').all(),
    prune: () =>
      tx(
        (time) => query('DELETE FROM orders WHERE created<=?').run(time - offer.retentionDays * day).changes,
      ),
    report: () =>
      tx((time) => {
        const cases = query(
          'SELECT ticket,reference,kind AS issue,opened FROM cases WHERE closed IS NULL',
        ).all();
        const closed = query('SELECT count(*) AS n FROM cases WHERE closed IS NOT NULL').get().n;
        const pending = query('SELECT count(*) AS n FROM processor WHERE applied IS NULL').get().n;
        const unclaimed = query(
          "SELECT count(*) AS n FROM orders WHERE state='paid' AND delivered IS NULL AND paid<=?",
        ).get(time - 5 * 60000).n;
        const urgent = query(`SELECT count(*) AS n FROM orders WHERE created<=? AND
          ((state='paid' AND delivered IS NULL) OR reference IN (SELECT reference FROM cases WHERE closed IS NULL)
          OR reference IN (SELECT reference FROM processor WHERE applied IS NULL))`).get(
          time - (offer.retentionDays - 3) * day,
        ).n;
        const totals = Object.keys(offer.prices).map((currency) => {
          const { captured, refunded } =
            query(`SELECT coalesce(sum(CASE WHEN paid IS NOT NULL THEN amount ELSE 0 END),0) AS captured,
          coalesce(sum(CASE WHEN refunded IS NOT NULL THEN amount ELSE 0 END),0) AS refunded FROM orders WHERE currency=?`).get(
              currency,
            );
          const provider = query(
            `SELECT coalesce(sum(CASE outcome WHEN 'paid' THEN amount WHEN 'refunded' THEN -amount ELSE 0 END),0) AS balance FROM processor WHERE currency=?`,
          ).get(currency).balance;
          return { currency, captured, refunded, net: captured - refunded, provider };
        });
        return {
          paused: paused(),
          pending,
          unclaimed,
          urgent,
          cases,
          closed,
          totals,
          attention: Boolean(
            pending || unclaimed || cases.length || totals.some((t) => t.net !== t.provider),
          ),
        };
      }),
  };
  return { create, status, simulate, claim, issue, admin, close: () => db.close() };
}
