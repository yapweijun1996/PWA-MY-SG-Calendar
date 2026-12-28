import type { Locale } from '../data/repository';
import { ProfileVault } from './ProfileVault';
import type { Snapshot } from './vault';

export function History({ locale, kind }: { locale: Locale; kind: Snapshot['kind'] }) {
  return <ProfileVault locale={locale} record={null} onLoad={() => {}} history={kind} />;
}
