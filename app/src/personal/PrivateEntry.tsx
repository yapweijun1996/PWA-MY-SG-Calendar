import type { Locale } from '../data/repository';
import type { PwaState } from '../pwa/use-pwa';
import { ChartUpdate } from './ChartUpdate';
import { OfflineInstall } from './OfflineInstall';
import { resolveBirth, getLunar, noonPillars, offsetLabel } from './birthCalendar';
import { History } from './History';
import { ProfileVault } from './ProfileVault';
import { Form, clock, cityName, Correction } from './BirthForm';
import { PairChart, ReusePair } from './PairChart';
import { ChartHome, homeLabels } from './ChartHome';
import ChartEntry from './ChartEntry';
import { calculatePrivate } from './privateAdapter';
import { privateLabels } from './privateLabels';
import './private.css';

export const tools = {
  ChartHome,
  homeLabels,
  resolveBirth,
  getLunar,
  noonPillars,
  offsetLabel,
  ProfileVault,
  History,
  PairChart,
  ReusePair,
  Update: import.meta.env.MODE === 'mobile-charts' ? ChartUpdate : null,
  Install: import.meta.env.MODE === 'mobile-charts' ? OfflineInstall : null,
  Form,
  Correction,
  cityName,
  clock,
  labels: privateLabels,
  calculate: calculatePrivate,
};
export default function PrivateEntry(props: {
  locale: Locale;
  autoOpen: boolean;
  dark: boolean;
  today: string;
  pwa?: PwaState;
}) {
  return <ChartEntry {...props} tools={tools} />;
}
