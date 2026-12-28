// Only aggregate alarm codes leave the operator's console. No ticket or order identifiers.
export async function probe(origin, report) {
  let healthy = false;
  try {
    const res = await fetch(origin + '/', {
      redirect: 'error',
      signal: AbortSignal.timeout(3000),
    });
    healthy = res.ok && (await res.text()).includes('<meta name="pair-build"');
  } catch {
    /* A stopped server is an alert, not a reason to drop the order report. */
  }
  const alerts = [
    !healthy && 'site',
    report.pending && 'unconfirmed',
    report.unclaimed && 'delivery',
    report.cases.some((ticket) => ticket.issue === 'download') && 'export',
    report.cases.length && 'support',
    report.urgent && 'retention',
    report.totals.some((t) => t.net !== t.provider) && 'balance',
  ].filter(Boolean);
  return { healthy, paused: report.paused, alerts };
}
