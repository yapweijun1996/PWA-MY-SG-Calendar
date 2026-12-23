import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChinesePack } from '../domain/chinese-calendar';
import type { HolidayPack } from '../domain/holidays';
import { regionalToday } from '../domain/civil-date';
import { locales, DataValidationError, downloadPack, loadPack, loadPreferences, savePack, preferencePatch, mergePreferencePatch, updatePreferences, loadHolidays, saveHolidays, downloadHolidays, newerPack, newerHolidays, type Preferences } from './repository';

function enqueue<T>(queue: { current: Promise<void> }, task: () => Promise<T>): Promise<T> {
  const next = queue.current.then(task, task);
  queue.current = next.then(() => undefined, () => undefined);
  return next;
}

export interface CalendarState {
  pack: ChinesePack | null;
  holidays: HolidayPack | null;
  preferences: Preferences;
  setPreferences: (update: Preferences | ((current: Preferences) => Preferences)) => void;
  ready: boolean;
  loaded: boolean;
  busy: boolean;
  persistent: boolean;
  refreshFailed: boolean;
  invalidData: boolean;
  online: boolean;
  refresh: () => Promise<void>;
  flushPreferences: () => Promise<void>;
}

// First run only: a stored preference always wins over the device language.
function deviceLocale() {
  for (const tag of globalThis.navigator?.languages ?? []) {
    const base = tag.toLowerCase().split('-')[0];
    const match = locales.find((code) => code.split('-')[0]!.toLowerCase() === base);
    if (match) return match;
  }
  return 'en' as const;
}
export function useCalendar(): CalendarState {
  const [pack,setPack]=useState<ChinesePack|null>(null);
  const [holidays,setHolidays]=useState<HolidayPack|null>(null);
  const [preferences,setPreferencesState]=useState<Preferences>(()=>({locale:deviceLocale(),weekStart:1,selectedDate:regionalToday(),region:'SG'}));
  const [ready,setReady]=useState(false);
  // True once stored preferences were read (or found unreadable), so the first paint uses them.
  const [loaded,setLoaded]=useState(false);
  const [busy,setBusy]=useState(false);
  const [persistent,setPersistent]=useState(true);
  const [refreshFailed,setRefreshFailed]=useState(false);
  const [invalidData,setInvalidData]=useState(false);
  const [online,setOnline]=useState(navigator.onLine);
  const saving=useRef(Promise.resolve());
  const refreshing=useRef(false);
  const preferenceFailed=useRef(false);
  const preferencesRef=useRef(preferences);
  // What storage is known to hold. Where it differs from preferencesRef, the field is not saved yet.
  const confirmed=useRef(preferences);
  const storedRead=useRef(false);
  const channel=useRef<BroadcastChannel|null>(null);
  const packQueue=useRef(Promise.resolve());
  const generation=useRef(0);
  const readyRef=useRef(false);
  const backgroundAbort=useRef<AbortController|null>(null);
  // Takes the stored record as confirmed and keeps the unsaved local edits on top of it.
  const adopt=useCallback((stored: Preferences|null)=>{
    storedRead.current=true;
    if(!stored)return;
    const local=preferencesRef.current;
    const merged=mergePreferencePatch(stored,preferencePatch(confirmed.current,local));
    confirmed.current=stored;
    if(JSON.stringify(merged)!==JSON.stringify(local)){
      preferencesRef.current=merged;
      setPreferencesState(merged);
    }
  },[]);
  useEffect(()=>{
    let active=true;
    const attempt=++generation.current;
    const abort=new AbortController();
    void (async()=>{
      let current: ChinesePack|null=null;
      let currentHolidays: HolidayPack|null=null;
      try {
        const [stored,settings,events]=await Promise.allSettled([loadPack(),loadPreferences(),loadHolidays()]);
        current=stored.status==='fulfilled'?stored.value:null;
        currentHolidays=events.status==='fulfilled'?events.value:null;
        if(active){
          setPack(current);setHolidays(currentHolidays);
          // A save queued before this point has already read storage, so this older read is skipped.
          if(settings.status==='fulfilled'&&!storedRead.current)adopt(settings.value);
          if([stored,settings,events].some(result=>result.status==='rejected'))setPersistent(false);
        }
      } catch { if(active)setPersistent(false); }
      if(active)setLoaded(true);
      // Packs already on the device are checked for a newer published version after the calendar is usable.
      const storedPack=current,storedHolidays=currentHolidays;
      if(!current && navigator.onLine){
        if(active)setBusy(true);
        try {
          current=await downloadPack(import.meta.env.BASE_URL,abort.signal);
          try {await savePack(current);} catch {if(active)setPersistent(false);}
          if(active)setPack(current);
        } catch(error) {if(active && !abort.signal.aborted){setRefreshFailed(true);setInvalidData(error instanceof DataValidationError);}}
      }
      if(!currentHolidays && navigator.onLine){
        if(active)setBusy(true);
        try {
          currentHolidays=await downloadHolidays(import.meta.env.BASE_URL,abort.signal);
          try {await saveHolidays(currentHolidays);}catch{if(active)setPersistent(false);}
          if(active)setHolidays(currentHolidays);
        }catch(error){if(active&&!abort.signal.aborted){setRefreshFailed(true);setInvalidData(error instanceof DataValidationError);}}
      }
      if(active){setBusy(false);setReady(true);readyRef.current=true;}
      if(!navigator.onLine)return;
      backgroundAbort.current=abort;
      // Serialize background checks with manual refresh so an older check cannot regress a newer saved pack.
      void enqueue(packQueue,async()=>{
        if(!active||attempt!==generation.current)return;
        // A failed check keeps the stored pack and stays silent; the manual refresh still reports errors.
        try {
          const next=storedPack&&await newerPack(import.meta.env.BASE_URL,storedPack.version,abort.signal);
          if(active&&attempt===generation.current&&next){
            try {await savePack(next);} catch {if(active&&attempt===generation.current)setPersistent(false);}
            if(active&&attempt===generation.current)setPack(next);
          }
        } catch { /* keep the stored pack */ }
        if(!active||attempt!==generation.current)return;
        try {
          const next=storedHolidays&&await newerHolidays(import.meta.env.BASE_URL,storedHolidays.version,abort.signal);
          if(active&&attempt===generation.current&&next){
            try {await saveHolidays(next);} catch {if(active&&attempt===generation.current)setPersistent(false);}
            if(active&&attempt===generation.current)setHolidays(next);
          }
        } catch { /* keep the stored pack */ }
      });
    })();
    const connectivity=()=>setOnline(navigator.onLine);
    window.addEventListener('online',connectivity);window.addEventListener('offline',connectivity);
    return ()=>{active=false;readyRef.current=false;if(backgroundAbort.current===abort)backgroundAbort.current=null;abort.abort();window.removeEventListener('online',connectivity);window.removeEventListener('offline',connectivity);};
  },[adopt]);
  useEffect(()=>{
    if(typeof BroadcastChannel!=='function')return;
    const channelInstance=new BroadcastChannel('my-sg-calendar-preferences');
    channel.current=channelInstance;
    const receive=()=>{
      saving.current=saving.current
        .then(async()=>adopt(await loadPreferences()))
        .catch(()=>{});
    };
    channelInstance.addEventListener('message',receive);
    return ()=>{channelInstance.removeEventListener('message',receive);channelInstance.close();if(channel.current===channelInstance)channel.current=null;};
  },[adopt]);
  // Saves every unconfirmed field, computed when its turn comes so it includes earlier failures and remote merges.
  const persist=useCallback(()=>{
    saving.current=saving.current
      .then(async()=>{
        // Never write over stored preferences that were not read; a failed read is retried here.
        if(!storedRead.current)adopt(await loadPreferences());
        const next=preferencesRef.current;
        const patch=preferencePatch(confirmed.current,next);
        if(Object.keys(patch).length>0){
          const merged=await updatePreferences(next,patch);
          confirmed.current=merged;
          if(preferencesRef.current===next&&JSON.stringify(merged)!==JSON.stringify(next)){
            preferencesRef.current=merged;
            setPreferencesState(merged);
          }
          channel.current?.postMessage({type:'preferences-changed'});
        }
        preferenceFailed.current=false;
      })
      .catch(()=>{preferenceFailed.current=true;setPersistent(false);});
  },[adopt]);
  const setPreferences=useCallback((update: Preferences | ((current: Preferences) => Preferences))=>{
    const previous=preferencesRef.current;
    const next=typeof update==='function'?update(previous):update;
    if(JSON.stringify(previous)===JSON.stringify(next))return;
    preferencesRef.current=next;
    setPreferencesState(next);
    persist();
  },[persist]);
  const refresh=useCallback(async()=>{
    if(refreshing.current)return;
    refreshing.current=true;
    const attempt=++generation.current;
    if(readyRef.current)backgroundAbort.current?.abort();
    setBusy(true);setRefreshFailed(false);setInvalidData(false);
    try {
      await enqueue(packQueue,async()=>{
        if(attempt!==generation.current)return;
        const next=await downloadPack(import.meta.env.BASE_URL);
        const events=await downloadHolidays(import.meta.env.BASE_URL);
        if(attempt!==generation.current)return;
        let durable=true;
        try {await savePack(next);}catch{durable=false;}
        try {await saveHolidays(events);}catch{durable=false;}
        if(attempt!==generation.current)return;
        setPersistent(durable&&!preferenceFailed.current);
        setPack(next);
        setHolidays(events);
      });
    } catch(error) {
      if(attempt===generation.current){setRefreshFailed(true);setInvalidData(error instanceof DataValidationError);}
    } finally {
      if(attempt===generation.current){refreshing.current=false;setBusy(false);}
    }
  },[]);
  return {pack,holidays,preferences,setPreferences,ready,loaded,busy,persistent,refreshFailed,invalidData,online,refresh,flushPreferences:async()=>{await saving.current;if(preferenceFailed.current)throw new Error('Preferences are not persisted');}};
}
