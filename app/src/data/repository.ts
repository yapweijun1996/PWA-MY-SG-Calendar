import { validateChinesePack, type ChinesePack } from '../domain/chinese-calendar';
import { civilParts } from '../domain/civil-date';
import { validateHolidayPack, type HolidayPack } from '../domain/holidays';
import { isRegion } from '../domain/regions';
import { isHeritageStyle, isLayers, isView, migrateLayout, type HeritageStyleId, type Layers, type LayoutId, type View } from '../layouts';

export const locales = ['en','zh-Hans','ms','ta'] as const;
export type Locale = typeof locales[number];
export type Density = 'comfortable' | 'dense';
export type CalendarSize = 'fit' | 'scroll';
export interface Preferences { locale: Locale; weekStart: 0 | 1; selectedDate: string; region: string; dark?: boolean; layout?: LayoutId; heritageStyle?: HeritageStyleId; density?: Density; calendarSize?: CalendarSize; view?: View; layers?: Layers; compare?: boolean; showHijri?: boolean; showSaka?: boolean; showTongSheng?: boolean }
export type PreferencePatch = Partial<{ [K in keyof Preferences]: Preferences[K] | undefined }>;
const PREFERENCE_FIELDS = [
  'locale',
  'weekStart',
  'selectedDate',
  'region',
  'dark',
  'layout',
  'heritageStyle',
  'density',
  'calendarSize',
  'view',
  'layers',
  'compare',
  'showHijri',
  'showSaka',
  'showTongSheng',
] as const satisfies readonly (keyof Preferences)[];
const DB_NAME = 'my-sg-calendar';
const STORE = 'state';
export class DataValidationError extends Error {}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    if (!globalThis.indexedDB) { reject(new Error('Storage unavailable')); return; }
    const request = indexedDB.open(DB_NAME,1);
    let failed = false;
    request.onupgradeneeded = ()=>{request.result.createObjectStore(STORE);};
    request.onerror = ()=>reject(request.error ?? new Error('Storage unavailable'));
    request.onblocked = ()=>{failed=true;reject(new Error('Storage upgrade blocked'));};
    request.onsuccess = ()=>{
      if(failed){request.result.close();return;}
      request.result.onversionchange = ()=>request.result.close();
      resolve(request.result);
    };
  });
}

async function read(key: string): Promise<unknown> {
  const db = await openDatabase();
  return new Promise((resolve,reject)=>{
    const transaction = db.transaction(STORE,'readonly');
    const request = transaction.objectStore(STORE).get(key);
    transaction.oncomplete = ()=>{db.close();resolve(request.result);};
    transaction.onabort = transaction.onerror = ()=>{db.close();reject(transaction.error ?? new Error('Storage read failed'));};
  });
}

async function loadValidatedPack<T>(key:string,validate:(value:unknown)=>T): Promise<T|null> {
  const value=await read(`active-${key}`);
  if(value===undefined) return null;
  try {return validate(value);} catch {
    const previous=await read(`previous-${key}`);
    return previous===undefined ? null : validate(previous);
  }
}

async function saveValidatedPack<T extends {version:string}>(key:string,pack:T,validate:(value:unknown)=>T): Promise<void> {
  validate(pack);
  const db=await openDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    const store=tx.objectStore(STORE);
    const prior=store.get(`active-${key}`);
    prior.onsuccess=()=>{
      if(prior.result !== undefined){
        try {const old=validate(prior.result);if(old.version!==pack.version)store.put(old,`previous-${key}`);} catch { /* Keep an already validated recovery pack. */ }
      }
      store.put(pack,`active-${key}`);
    };
    tx.oncomplete=()=>{db.close();resolve();};
    tx.onabort=tx.onerror=()=>{db.close();reject(tx.error ?? new Error('Storage write failed'));};
  });
}

function validPreferences(value:unknown):value is Preferences {
  if(!value || typeof value!=='object')return false;
  const p=value as Partial<Preferences>;
  return locales.includes(p.locale as Locale) && (p.weekStart===0 || p.weekStart===1)
    && typeof p.selectedDate==='string' && Boolean(civilParts(p.selectedDate)) && p.selectedDate>='1900-01-01' && p.selectedDate<='2100-12-31'
    && (p.dark===undefined||typeof p.dark==='boolean') && isRegion(p.region);
}
// Layout and view fields are optional and migrated or dropped individually, so an obsolete value never discards the other preferences.
function normalizePreferences(value:Preferences):Preferences {
  const {layout,heritageStyle,density,calendarSize,view,layers,compare,showHijri,showSaka,showTongSheng,...rest}=value as Omit<Preferences,'layout'|'heritageStyle'|'density'|'calendarSize'|'view'|'layers'|'compare'|'showHijri'|'showSaka'> & Record<'layout'|'heritageStyle'|'density'|'calendarSize'|'view'|'layers'|'compare'|'showHijri'|'showSaka',unknown>;
  const migrated=migrateLayout(layout);
  return {...rest,...(migrated?{layout:migrated}:{}),...(isHeritageStyle(heritageStyle)?{heritageStyle}:{}),...(density==='comfortable'||density==='dense'?{density}:{}),
    ...(calendarSize==='fit'||calendarSize==='scroll'?{calendarSize}:{}),...(isView(view)?{view}:{}),...(isLayers(layers)?{layers}:{}),...(typeof compare==='boolean'?{compare}:{}),...(typeof showHijri==='boolean'?{showHijri}:{}),...(typeof showSaka==='boolean'?{showSaka}:{}),...(typeof showTongSheng==='boolean'?{showTongSheng}:{})};
}
export function validatePreferences(value: unknown): Preferences | null {
  return validPreferences(value) ? normalizePreferences(value) : null;
}
export function preferencePatch(previous: Preferences, next: Preferences): PreferencePatch {
  const patch: PreferencePatch = {};
  const keys = new Set([...Object.keys(previous), ...Object.keys(next)]) as Set<keyof Preferences>;
  for (const key of keys) {
    if (JSON.stringify(previous[key]) !== JSON.stringify(next[key]))
      (patch as Record<keyof Preferences, unknown>)[key] = (next as unknown as Record<keyof Preferences, unknown>)[key];
  }
  return patch;
}
export function mergePreferencePatch(base: Preferences, patch: PreferencePatch): Preferences {
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) delete merged[key];
    else merged[key] = value;
  }
  return merged as unknown as Preferences;
}
export async function loadPreferences(): Promise<Preferences | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const base = store.get('preferences');
    const fields = PREFERENCE_FIELDS.map((key) => [key, store.get(`preference-field:${key}`)] as const);
    tx.oncomplete = () => {
      db.close();
      const root = base.result;
      const merged: unknown = root && typeof root === 'object' && !Array.isArray(root) ? { ...root } : root;
      if (merged && typeof merged === 'object' && !Array.isArray(merged)) {
        const record = merged as Record<string, unknown>;
        for (const [key, request] of fields) {
          const entry = request.result;
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          if ('deleted' in entry) delete record[key];
          else if ('value' in entry) record[key] = entry.value;
        }
      }
      resolve(validatePreferences(merged));
    };
    tx.onabort = tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Storage read failed'));
    };
  });
}

// Reuse the preference writer so a fast reload cannot interrupt a new open request.
// Data pack transactions remain independent and still release their own connections.
let writer: { factory: IDBFactory; db: IDBDatabase } | undefined;
async function preferenceDatabase(): Promise<IDBDatabase> {
  const factory = globalThis.indexedDB;
  if (!writer || writer.factory !== factory) {
    if (writer) writer.db.close();
    const connection = await openDatabase();
    writer = { factory, db: connection };
    const release = () => {
      if (writer?.db === connection) writer = undefined;
      connection.close();
    };
    connection.onversionchange = release;
    connection.onclose = release;
  }
  return writer.db;
}
function currentPreferenceDatabase(): IDBDatabase | null {
  return writer && writer.factory === globalThis.indexedDB ? writer.db : null;
}
// Reader controls are independent scalars. Never serialize a component's state,
// a chart, or a calendar preference object to either key.
const CHART_LOCALE = 'chart-locale';
const CHART_APPEARANCE = 'chart-appearance';
export interface ChartAppearance {
  palette: 'amber' | 'iris' | 'rose';
  dark: boolean;
  density: 'roomy' | 'tight';
}
export interface ChartSettings {
  locale: Locale | null;
  appearance: ChartAppearance | null;
}
export function isChartAppearance(value: unknown): value is ChartAppearance {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const { palette, dark, density } = value as Partial<ChartAppearance>;
  return (
    (palette === 'amber' || palette === 'iris' || palette === 'rose') &&
    typeof dark === 'boolean' &&
    (density === 'roomy' || density === 'tight')
  );
}
function readAppearance(value: unknown): ChartAppearance | null {
  if (typeof value !== 'string') return null;
  const [palette, mode, density, extra] = value.split(':', 4);
  if (extra !== undefined || (mode !== 'light' && mode !== 'dark')) return null;
  const choice = { palette, dark: mode === 'dark', density };
  return isChartAppearance(choice) ? choice : null;
}
export async function loadChartSettings(): Promise<ChartSettings> {
  // Prime the existing writer before the first selection, including a quick reload.
  const db = currentPreferenceDatabase() ?? (await preferenceDatabase());
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const language = store.get(CHART_LOCALE);
    const appearance = store.get(CHART_APPEARANCE);
    tx.oncomplete = () =>
      resolve({
        locale: locales.find((locale) => locale === language.result) ?? null,
        appearance: readAppearance(appearance.result),
      });
    tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Reader settings read failed'));
  });
}
export async function loadChartLocale(): Promise<Locale | null> {
  return (await loadChartSettings()).locale;
}
async function saveChartSetting(key: typeof CHART_LOCALE | typeof CHART_APPEARANCE, value: string | null) {
  const db = currentPreferenceDatabase() ?? (await preferenceDatabase());
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    if (value === null) store.delete(key);
    else store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Reader setting save failed'));
    tx.commit?.();
  });
}
export async function saveChartLocale(locale: Locale): Promise<void> {
  if (!locales.includes(locale)) throw new Error('Invalid language');
  return saveChartSetting(CHART_LOCALE, locale);
}
export async function saveChartAppearance(value: ChartAppearance | null): Promise<void> {
  if (value === null) return saveChartSetting(CHART_APPEARANCE, null);
  if (!isChartAppearance(value)) throw new Error('Invalid appearance');
  const { palette, dark, density } = value;
  return saveChartSetting(CHART_APPEARANCE, [palette, dark ? 'dark' : 'light', density].join(':'));
}

export async function savePreferences(preferences: Preferences): Promise<void> {
  if(!validPreferences(preferences))throw new Error('Invalid preferences');
  const db = currentPreferenceDatabase() ?? (await preferenceDatabase());
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    const store=tx.objectStore(STORE);
    store.put(preferences,'preferences');
    for(const key of PREFERENCE_FIELDS)store.delete(`preference-field:${key}`);
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Preference save failed'));
    tx.commit?.();
  });
}

/** Merge only the fields this tab changed into the latest stored preferences in one transaction. */
export async function updatePreferences(next: Preferences, patch: PreferencePatch): Promise<Preferences> {
  if(!validPreferences(next))throw new Error('Invalid preferences');
  const db = currentPreferenceDatabase() ?? (await preferenceDatabase());
  const normalized = normalizePreferences(next);
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    const store=tx.objectStore(STORE);
    store.put(normalized,'preferences');
    for(const [key,value] of Object.entries(patch))
      store.put(value===undefined?{deleted:true}:{value},`preference-field:${key}`);
    tx.oncomplete=()=>resolve(normalized);
    tx.onabort=tx.onerror=()=>reject(tx.error ?? new Error('Preference save failed'));
    tx.commit?.();
  });
}

// The manifest names the current pack for each kind, so publishing a new year range needs no app release.
// Manifests published before `kind` existed are matched by their file name instead.
type PackKind='chinese-calendar'|'holidays';
const legacyFile:Record<PackKind,RegExp>={'chinese-calendar':/^chinese-\d{4}-\d{4}\.json$/,holidays:/^holidays-\d{4}-\d{4}\.json$/};
/** Resolves to null when `current` is already the published version, without downloading the pack. */
async function downloadValidatedPack<T extends {version:string}>(baseUrl:string,kind:PackKind,validate:(value:unknown)=>T,signal?:AbortSignal,current?:string): Promise<T|null> {
  const response=await fetch(`${baseUrl}data/manifest.json`,{cache:'no-store',...(signal?{signal}:{})});
  if(!response.ok)throw new Error('Calendar manifest unavailable');
  const manifest: unknown=await response.json().catch(()=>{throw new DataValidationError('Invalid manifest JSON');});
  if(!manifest || typeof manifest!=='object' || !('schemaVersion' in manifest) || manifest.schemaVersion!==1 || !('packs' in manifest) || !Array.isArray(manifest.packs))throw new DataValidationError('Invalid manifest');
  const packs=manifest.packs.filter((p):p is {file:string;kind?:unknown}=>p&&typeof p==='object'&&'file' in p&&typeof p.file==='string');
  const entries=packs.some(p=>p.kind!==undefined)?packs.filter(p=>p.kind===kind):packs.filter(p=>legacyFile[kind].test(p.file));
  const entry: unknown=entries.length===1?entries[0]:null;
  if(!entry || typeof entry!=='object' || !('file' in entry) || typeof entry.file!=='string' || !/^[a-z0-9][a-z0-9-]{0,80}\.json$/.test(entry.file)
    || !('sha256' in entry) || typeof entry.sha256!=='string' || !/^[a-f0-9]{64}$/.test(entry.sha256))throw new DataValidationError('Invalid data entry');
  if(current!==undefined && 'version' in entry && entry.version===current)return null;
  const data=await fetch(`${baseUrl}data/${entry.file}`,{cache:'no-store',...(signal?{signal}:{})});
  if(!data.ok)throw new Error('Calendar pack unavailable');
  const bytes=await data.arrayBuffer();
  if(bytes.byteLength>2_000_000)throw new DataValidationError('Calendar pack too large');
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const hex=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  if(hex!==entry.sha256)throw new DataValidationError('Calendar pack checksum mismatch');
  try {
    const pack=validate(JSON.parse(new TextDecoder().decode(bytes)));
    if(!('version' in entry) || pack.version!==entry.version)throw new Error('Calendar version mismatch');
    return pack;
  }catch(error){throw new DataValidationError(error instanceof Error?error.message:'Invalid pack');}
}
async function required<T>(pack:Promise<T|null>):Promise<T> {const value=await pack;if(!value)throw new Error('Calendar pack unavailable');return value;}

export const loadPack=()=>loadValidatedPack('chinese',validateChinesePack);
export const savePack=(pack:ChinesePack)=>saveValidatedPack('chinese',pack,validateChinesePack);
export const downloadPack=(base:string,signal?:AbortSignal)=>required(downloadValidatedPack(base,'chinese-calendar',validateChinesePack,signal));
/** The published pack when it differs from `current`, otherwise null. */
export const newerPack=(base:string,current:string,signal?:AbortSignal)=>downloadValidatedPack(base,'chinese-calendar',validateChinesePack,signal,current);
export const loadHolidays=()=>loadValidatedPack('holidays',validateHolidayPack);
export const saveHolidays=(pack:HolidayPack)=>saveValidatedPack('holidays',pack,validateHolidayPack);
export const downloadHolidays=(base:string,signal?:AbortSignal)=>required(downloadValidatedPack(base,'holidays',validateHolidayPack,signal));
export const newerHolidays=(base:string,current:string,signal?:AbortSignal)=>downloadValidatedPack(base,'holidays',validateHolidayPack,signal,current);
