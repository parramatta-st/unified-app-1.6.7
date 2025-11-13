
import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchCSV } from '../lib/csv';
import type { PronounSet } from '../lib/tokens';

type Student = { Name?:string; Email?:string; Year?:string; Gender?:string; Pronouns?:string };

function inferPronouns(s?: Student): PronounSet {
  const raw = (s?.Pronouns || s?.Gender || '').toLowerCase().trim();
  if (raw.includes('she')) return 'she/her';
  if (raw.includes('he')) return 'he/him';
  if (raw.includes('they')) return 'they/them';
  return '';
}

export default function StudentPicker({
  value,
  onChange,
  onPronouns,
  onEmail,
  required
}: {
  value: string;
  onChange: (v: string) => void;
  onPronouns?: (p: PronounSet) => void;
  onEmail?: (email: string) => void;
  required?: boolean;
}) {
  const [list, setList] = useState<Student[]>([]);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const url = process.env.NEXT_PUBLIC_CONTACTS_CSV_URL as string | undefined;
        const rows = await fetchCSV<Student>(url);
        const cleaned = rows.filter(s => (s.Name || '').trim());
        setList(() =>
          cleaned.slice().sort((a, b) => (a.Name || '').localeCompare(b.Name || ''))
        );
      } catch (error) {
        console.error('Failed to load students', error);
        setList([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (!value) setQ('');
  }, [value]);

  // click outside to close
  useEffect(() => {
    const h = (e:MouseEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as any)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const entries = useMemo(
    () => list.map(s => ({ name: s.Name || '', email: s.Email || '', meta: s })),
    [list]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return entries.slice(0, 50);
    return entries
      .filter(item => item.name.toLowerCase().includes(query) || item.email.toLowerCase().includes(query))
      .slice(0, 50);
  }, [entries, q]);

  const pick = (s: {name:string; email:string; meta:Student}) => {
    const v = s.name;
    onChange(v);
    onPronouns && onPronouns(inferPronouns(s.meta));
    onEmail && onEmail(s.email || '');
    setQ('');
    setOpen(false);
  };

  const displayValue = open ? q : (q || value);

  return (
    <div className="relative" ref={rootRef} style={{position:'relative'}}>
      <input
        className="input"
        placeholder="Search name or email..."
        value={displayValue}
        onChange={e => setQ(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const next = filtered[0];
            if (next) pick(next);
          }
          if (e.key === 'Escape') {
            e.preventDefault();
            setOpen(false);
            (e.currentTarget as HTMLInputElement).blur();
          }
        }}
        required={required}
      />
      {open && (
        <div className="suggest-panel">
          {filtered.map(item => (
            <div key={item.email + '|' + item.name} className="suggest-item" onClick={() => pick(item)}>
              <div>{item.name}</div>
              <div className="suggest-hint">{item.email}</div>
            </div>
          ))}
          {!filtered.length && <div className="suggest-item suggest-hint">No matches</div>}
        </div>
      )}
    </div>
  );
}
