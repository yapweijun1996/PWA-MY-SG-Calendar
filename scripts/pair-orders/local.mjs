// Run from the project root. No public listener, production mode or payment provider.
import { mkdirSync } from 'node:fs';
import { probe } from './operations.mjs';
import { ledger } from './ledger.mjs';
import { readBuild, serve } from './server.mjs';

const port = 4191;
const command = process.argv[2] ?? 'serve';
const home = 'target/order-state';
process.umask(0o077);
mkdirSync(home, { recursive: true, mode: 0o700 });
const db = ledger(home + '/rehearsal.sqlite');
const { admin } = db;
const commands = ['serve', 'pause', 'resume', 'report', 'resolve', 'reconcile', 'watch', 'prune'];
if (!commands.includes(command)) throw Error('Use ' + commands.join(', '));
if (command === 'serve') {
  const site = await serve({ db, build: readBuild('target/order-preview'), port });
  console.log('Local test orders only. No charges. ' + site.origin + '/#pair');
  const shutdown = async () => {
    await site.close();
    db.close();
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
} else {
  try {
    if (command !== 'prune') admin.prune();
    if (command === 'pause' || command === 'resume') admin.pause(command === 'pause');
    if (command === 'resolve') admin.resolve(process.argv[3] || '');
    if (command === 'prune') console.log('Expired records removed:', admin.prune());
    if (command === 'reconcile') for (const event of admin.outstanding()) admin.notify(event);
    const report = admin.report();
    if (command === 'watch') {
      const result = await probe('http://127.0.0.1:' + port, report);
      // The loopback drill uses a single manual probe. Never install a recurring job here.
      console.log(JSON.stringify(result));
      if (result.alerts.length) process.exitCode = 1;
    } else console.log(JSON.stringify(report, null, 2));
  } finally {
    db.close();
  }
}
