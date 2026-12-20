// @vitest-environment node
import { readFileSync } from 'node:fs';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import { downloadPack, newerPack, loadPack, loadPreferences, savePack, savePreferences, loadHolidays, saveHolidays, preferencePatch, updatePreferences, type Preferences } from './repository';
import { validateChinesePack } from '../domain/chinese-calendar';
import { holidayQuery, validateHolidayPack } from '../domain/holidays';

const bytes=readFileSync(new URL('../../public/data/chinese-2026-2036.json',import.meta.url));
const manifest=readFileSync(new URL('../../public/data/manifest.json',import.meta.url),'utf8');
const pack=validateChinesePack(JSON.parse(bytes.toString()));
const holidays=validateHolidayPack(JSON.parse(readFileSync(new URL('../../public/data/holidays-2026-2027.json',import.meta.url),'utf8')));
beforeEach(()=>vi.stubGlobal('indexedDB',new IDBFactory()));
afterEach(()=>{vi.unstubAllGlobals();vi.restoreAllMocks();});
async function corrupt(key:string,value:unknown) {
  await new Promise<void>((resolve,reject)=>{
    const open=indexedDB.open('my-sg-calendar',1);
    open.onsuccess=()=>{const db=open.result;const tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,key);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>reject(tx.error);};
  });
}
test('atomic promotion retains a valid recovery pack and preferences',async()=>{
  const prefs={locale:'ta',weekStart:0,selectedDate:'2026-02-17',region:'SG'} as const;
  await savePreferences(prefs);await savePack(pack);
  const next={...pack,version:'lunar-2026-2036-aaaaaaaaaaaa'};
  await savePack(next);expect((await loadPack())?.version).toBe(next.version);
  await corrupt('active-chinese',{broken:true});
  expect((await loadPack())?.version).toBe(pack.version);
  expect(await loadPreferences()).toEqual(prefs);
});
test('invalid replacement and aborted write leave the prior pack readable',async()=>{
  await savePack(pack);
  await expect(savePack({...pack,records:[]})).rejects.toThrow();
  const put=IDBObjectStore.prototype.put;
  const spy=vi.spyOn(IDBObjectStore.prototype,'put').mockImplementation(function(this:IDBObjectStore,...args:Parameters<typeof put>){
    const result=put.apply(this,args);this.transaction.abort();return result;
  });
  await expect(savePack({...pack,version:'lunar-2026-2036-bbbbbbbbbbbb'})).rejects.toThrow();
  spy.mockRestore();expect((await loadPack())?.version).toBe(pack.version);
});

test('MY holiday pack promotion preserves prior coverage, preferences and Chinese data',async()=>{
  const previous=structuredClone(holidays);
  previous.version='holidays-before-my-import';
  previous.records=previous.records.filter(row=>row.country==='SG').map(row=>({...row,datasetVersion:previous.version}));
  previous.sources=previous.sources.filter(row=>row.country==='SG');
  previous.coverage=previous.coverage.map(row=>row.region==='SG'?row:{...row,status:'unknown',sourceRefs:[]});
  const prefs={locale:'ms',weekStart:1,selectedDate:'2026-07-05',region:'MY-02'} as const;
  await savePack(pack);await savePreferences(prefs);await saveHolidays(previous);
  expect(holidayQuery(prefs.selectedDate,prefs.region,await loadHolidays()).coverage).toBe('unknown');
  await saveHolidays(holidays);
  expect(holidayQuery(prefs.selectedDate,prefs.region,await loadHolidays()).records[0]?.id).toBe('my-kedah-sultan-birthday-2026-07-05');
  await expect(saveHolidays({...holidays,sources:[]})).rejects.toThrow();
  expect((await loadHolidays())?.version).toBe(holidays.version);
  await corrupt('active-holidays',{broken:true});
  expect((await loadHolidays())?.version).toBe(previous.version);
  expect((await loadPack())?.version).toBe(pack.version);
  expect(await loadPreferences()).toEqual(prefs);
});
test('storage absence, eviction and an incompatible newer schema are explicit',async()=>{
  expect(await loadPack()).toBeNull();
  vi.stubGlobal('indexedDB',undefined);await expect(loadPack()).rejects.toThrow('Storage unavailable');
  vi.stubGlobal('indexedDB',new IDBFactory());
  await new Promise<void>((resolve)=>{const req=indexedDB.open('my-sg-calendar',2);req.onsuccess=()=>{req.result.close();resolve();};});
  await expect(loadPack()).rejects.toThrow();
});
test('verified download rejects tampering and interrupted transport',async()=>{
  const fetchMock=vi.fn().mockResolvedValueOnce(new Response(manifest)).mockResolvedValueOnce(new Response(bytes));
  vi.stubGlobal('fetch',fetchMock);
  expect((await downloadPack('/calendar/')).version).toBe(pack.version);
  fetchMock.mockResolvedValueOnce(new Response(manifest)).mockResolvedValueOnce(new Response('{}'));
  await expect(downloadPack('/calendar/')).rejects.toThrow('checksum');
  fetchMock.mockRejectedValueOnce(new DOMException('Aborted','AbortError'));
  await expect(downloadPack('/calendar/')).rejects.toThrow('Aborted');
});
test('concurrent tabs merge only their changed preference fields without stale overwrite',async()=>{
  const base: Preferences={locale:'en',weekStart:1,selectedDate:'2026-02-17',region:'SG'};
  await savePreferences(base);
  const dated: Preferences={...base,selectedDate:'2026-02-18'};
  const regional: Preferences={...base,region:'MY-01'};
  const localized: Preferences={...base,locale:'zh-Hans'};
  const [a,b,c]=await Promise.all([
    updatePreferences(dated,preferencePatch(base,dated)),
    updatePreferences(regional,preferencePatch(base,regional)),
    updatePreferences(localized,preferencePatch(base,localized)),
  ]);
  expect(a.selectedDate).toBe('2026-02-18');
  expect(b.region).toBe('MY-01');
  expect(c.locale).toBe('zh-Hans');
  expect(await loadPreferences()).toEqual({...base,selectedDate:'2026-02-18',region:'MY-01',locale:'zh-Hans'});
  await expect(updatePreferences({...base,region:'XX'},{region:'XX'})).rejects.toThrow('Invalid preferences');
  expect(await loadPreferences()).toEqual({...base,selectedDate:'2026-02-18',region:'MY-01',locale:'zh-Hans'});
});

test('layout preferences round-trip, legacy presets migrate and unknown values are dropped without losing other preferences',async()=>{
  const base={locale:'en',weekStart:1,selectedDate:'2026-02-17',region:'SG'} as const;
  const prefs={...base,layout:'heritage',heritageStyle:'kalendar-kuda'} as const;
  await savePreferences(prefs);
  expect(await loadPreferences()).toEqual(prefs);
  await corrupt('preferences',{...base,layout:'focus'});
  expect((await loadPreferences())?.layout).toBe('focus');
  await corrupt('preferences',{...base,layout:'full'});
  expect((await loadPreferences())?.layout).toBe('classic');
  await corrupt('preferences',{...base,density:'dense'});
  expect((await loadPreferences())?.density).toBe('dense');
  const session={...base,view:'week',compare:true,layers:{lunar:false,holidays:true,festivals:true,sky:false}} as const;
  await savePreferences(session);
  expect(await loadPreferences()).toEqual(session);
  await corrupt('preferences',{...base,view:'decade',compare:'yes',layers:{lunar:false}});
  expect(await loadPreferences()).toEqual(base);
  await corrupt('preferences',{...base,layout:'sidebar-left',heritageStyle:'neon',density:'huge'});
  expect(await loadPreferences()).toEqual(base);
});

test('the manifest picks the pack by kind, skips an unchanged version and rejects unsafe file names',async()=>{
  const listed=JSON.parse(manifest) as {packs:{kind?:string;file:string;version:string;sha256:string}[]};
  const fetchMock=vi.fn();vi.stubGlobal('fetch',fetchMock);
  // Unchanged: only the manifest is requested.
  fetchMock.mockResolvedValueOnce(new Response(manifest));
  expect(await newerPack('/calendar/',pack.version)).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  // A different stored version downloads the published pack.
  fetchMock.mockResolvedValueOnce(new Response(manifest)).mockResolvedValueOnce(new Response(bytes));
  expect((await newerPack('/calendar/','hko-2026-2027-aaaaaaaaaaaa'))?.version).toBe(pack.version);
  expect(String(fetchMock.mock.calls.at(-1)?.[0])).toBe('/calendar/data/chinese-2026-2036.json');
  // Manifests published before `kind` existed still resolve by file name.
  const legacy={...listed,packs:listed.packs.map(({kind,...rest})=>{void kind;return rest;})};
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(legacy))).mockResolvedValueOnce(new Response(bytes));
  expect((await downloadPack('/calendar/')).version).toBe(pack.version);
  // A file name is never used as a path.
  const unsafe={...listed,packs:listed.packs.map(entry=>entry.kind==='chinese-calendar'?{...entry,file:'../secret.json'}:entry)};
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(unsafe)));
  await expect(downloadPack('/calendar/')).rejects.toThrow('Invalid data entry');
});
