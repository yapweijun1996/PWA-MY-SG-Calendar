import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { tr } from './common';
import { firstBirthYear, lastBirthYear } from './privateInput';
import './birthYear.css';

const civilYears = Array.from({ length: lastBirthYear - firstBirthYear + 1 }, (_, i) =>
  String(firstBirthYear + i),
);
const lunarYears = [String(firstBirthYear - 1), ...civilYears];
const listId = 'birth-year-listbox';

function revealActive(list: HTMLDivElement) {
  const item = list.querySelector<HTMLElement>('[data-active=true]');
  if (!item) return;
  if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
  else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
    list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
}

// The full-screen dialog and the popup share a fixed origin. On iOS, the
// keyboard can shift both client rects while visualViewport still reports
// the pan. Measure from the dialog so the pan is applied only once.
function fieldBox(input: HTMLInputElement) {
  const dialog = input.closest('dialog');
  const origin = dialog?.getBoundingClientRect();
  const y = origin?.top ?? 0;
  const box = input.getBoundingClientRect();
  const header = dialog?.querySelector('.pc-nav')?.getBoundingClientRect();
  return {
    left: box.left - (origin?.left ?? 0),
    width: box.width,
    top: box.top - y,
    bottom: box.bottom - y,
    headerBottom: header ? header.bottom - y : 0,
  };
}

// The form can sit inside a clipped review card in a scrolling modal. Keep
// the list in the dialog's focus tree and outside the mobile keyboard area.
function placeList(input: HTMLInputElement, popup: HTMLDivElement) {
  const box = fieldBox(input);
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const bottom = top + (viewport?.height ?? window.innerHeight);
  const left = viewport?.offsetLeft ?? 0;
  const width = viewport?.width ?? window.innerWidth;
  const start = Math.max(top, box.headerBottom);
  const below = bottom - box.bottom - 10;
  const above = box.top - start - 10;
  // A landscape keyboard and autofill bar can leave less than one option
  // above AND below the input. Use the wider side without moving focus.
  const before = box.left - left - 16;
  const after = left + width - box.left - box.width - 16;
  const sideRoom = Math.max(before, after);
  const side = Math.max(above, below) < 46 && sideRoom >= 112;
  const up = !side && below < 200 && above > below;
  const size = side ? Math.min(sideRoom, 416) : Math.min(Math.max(156, box.width), width - 16);
  const available = side ? bottom - start - 8 : up ? above : below;
  const height = Math.max(0, Math.min(240, available));
  const x = side
    ? before >= after
      ? box.left - size - 8
      : box.left + box.width + 8
    : Math.max(left + 8, Math.min(box.left, left + width - size - 8));
  const y = side ? start + 4 : up ? box.top - 4 : box.bottom + 4;
  const changed =
    popup.hasAttribute('data-side') !== side ||
    popup.style.width !== size + 'px' ||
    popup.style.maxHeight !== height + 'px';
  popup.toggleAttribute('data-side', side);
  popup.style.visibility = box.bottom < start || box.top > bottom || height < 1 ? 'hidden' : '';
  popup.style.left = x + 'px';
  popup.style.width = size + 'px';
  popup.style.top = y + 'px';
  popup.style.transform = up ? 'translateY(-100%)' : '';
  popup.style.maxHeight = height + 'px';
  if (changed) revealActive(popup);
}

export function BirthYear({
  locale,
  year,
  lunar,
  invalid,
  onChange,
}: {
  locale: Locale;
  year: string;
  lunar: boolean;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const entering = useRef(false);
  const years = lunar ? lunarYears : civilYears;
  const [mode, setMode] = useState<'browse' | 'filter' | null>(null);
  const [active, setActive] = useState<string | null>(null);

  const open = mode !== null;
  const options = mode === 'browse' ? years : years.filter((value) => value.startsWith(year));
  const valid = years.includes(year);
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const title = t('出生年份', 'Birth year', 'Tahun lahir', 'பிறந்த ஆண்டு');
  const range = years[0] + '–' + lastBirthYear;
  const hint = t(
    '输入四位年份或从列表选择',
    'Type four digits or select a year',
    'Taip empat digit atau pilih tahun',
    'நான்கு இலக்கங்களை உள்ளிடவும் அல்லது ஆண்டைத் தேர்வு செய்யவும்',
  );
  const error =
    t(
      '请输入范围内的四位年份',
      'Enter a four-digit year in range',
      'Masukkan tahun empat digit dalam julat',
      'வரம்பிற்குள் நான்கு இலக்க ஆண்டை உள்ளிடவும்',
    ) +
    ' · ' +
    range;
  const bad = !valid && (invalid || (!open && !!year) || !options.length);

  useLayoutEffect(() => {
    const field = input.current,
      list = popup.current;
    if (!open || !field || !list) return;
    const position = () => placeList(field, list);
    const onScroll = (event: Event) => {
      if (event.target !== list) position();
    };
    const viewport = window.visualViewport;
    const resize = () => {
      const rect = fieldBox(field);
      const top = viewport?.offsetTop ?? 0;
      if (
        document.activeElement === field &&
        (rect.top < top || rect.bottom > top + (viewport?.height ?? window.innerHeight))
      )
        field.scrollIntoView?.({ block: 'center' });
      position();
    };
    position();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', position);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', position);
    };
  }, [open]);

  useLayoutEffect(() => {
    const list = popup.current;
    if (!list) return;
    if (active) revealActive(list);
    else list.scrollTop = 0;
  }, [active, mode, year]);

  function close() {
    setMode(null);
    setActive(null);
  }
  function browse() {
    setMode(valid || !year ? 'browse' : 'filter');
    setActive(valid ? year : null);
  }
  function edit(value: string) {
    // Keep the draft controlled so a partial replacement survives a tab switch.
    onChange(value);
    setMode('filter');
    setActive(null);
  }
  function choose(value: string) {
    onChange(value);
    close();
    input.current?.focus();
  }
  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const key = event.key;
    if (open && key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (open && key === 'Enter') {
      event.preventDefault();
      if (active && options.includes(active)) choose(active);
      else if (valid) close();
      return;
    }
    if (event.shiftKey || event.ctrlKey || event.metaKey) return;
    const arrow = key === 'ArrowDown' || key === 'ArrowUp';
    if (!arrow && !(open && ['PageDown', 'PageUp', 'Home', 'End'].includes(key))) return;
    event.preventDefault();
    const all = !open && valid ? years : options;
    if (!open) browse();
    if (!all.length) return;
    const index = all.indexOf(active ?? year);
    const last = all.length - 1;
    const step = key === 'PageDown' ? 5 : key === 'PageUp' ? -5 : key === 'ArrowDown' ? 1 : -1;
    const next =
      key === 'Home'
        ? 0
        : key === 'End'
          ? last
          : index < 0
            ? step > 0
              ? 0
              : last
            : Math.min(last, Math.max(0, index + step));
    setActive(all[next]!);
  }
  return (
    <div className="pc-birth-year">
      <input
        ref={input}
        id="birth-year"
        type="text"
        required
        inputMode="numeric"
        pattern="[0-9]{4}"
        autoComplete="off"
        spellCheck={false}
        role="combobox"
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        aria-activedescendant={open && active ? listId + '-' + active : undefined}
        aria-invalid={bad}
        aria-label={title}
        aria-describedby="birth-year-hint"
        placeholder={t('年份', 'Year', 'Tahun', 'ஆண்டு')}
        value={year}
        onChange={(event) => edit(event.currentTarget.value)}
        onPointerDown={(event) => {
          entering.current = event.currentTarget !== document.activeElement;
        }}
        onFocus={(event) => {
          if (valid) event.currentTarget.select();
          browse();
        }}
        onClick={(event) => {
          // WebKit can collapse the focus selection when the tap finishes.
          // Subsequent taps should place the caret for single-digit edits.
          if (entering.current && valid) {
            const field = event.currentTarget;
            requestAnimationFrame(() => {
              if (entering.current && document.activeElement === field && field.value === year)
                field.select();
              entering.current = false;
            });
          }
          if (!open) browse();
        }}
        onBlur={close}
        onKeyDownCapture={keyDown}
      />
      <span className="sr-only" id="birth-year-hint">
        {bad ? error : hint + ' · ' + range}
      </span>
      <button
        type="button"
        className="pc-year-action"
        id={year ? 'birth-year-clear' : 'birth-year-toggle'}
        tabIndex={-1}
        aria-label={
          year
            ? t('清除年份', 'Clear year', 'Kosongkan tahun', 'ஆண்டை அழிக்கவும்')
            : t('选择年份', 'Choose year', 'Pilih tahun', 'ஆண்டைத் தேர்வு செய்க')
        }
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          input.current?.focus();
          if (year) edit('');
          else if (open) close();
          else browse();
        }}
      >
        <Icon name={year ? 'close' : 'down'} />
      </button>
      {open && (
        <div
          className="pc-year-popup"
          tabIndex={-1}
          ref={popup}
          onMouseDown={(event) => event.preventDefault()}
        >
          <div role="listbox" id={listId} aria-label={title}>
            {options.map((value) => (
              <div
                key={value}
                role="option"
                id={listId + '-' + value}
                aria-selected={year === value}
                data-year={value}
                data-active={active === value}
                onClick={() => choose(value)}
              >
                {value}
                {year === value && <Icon name="check" />}
              </div>
            ))}
          </div>
          {!options.length && <div role="status">{error}</div>}
        </div>
      )}
    </div>
  );
}
