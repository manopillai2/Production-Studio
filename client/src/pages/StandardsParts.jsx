// Small pieces shared by the Studio Standards page and the project's Release stage.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useStudio, Field } from '../ui.jsx';

export const S = '/api/standards';

/** Load a URL and give back [data, reload]. */
export function useLoad(url) {
  const { toast } = useStudio();
  const [data, setData] = useState(null);
  const load = useCallback(() => (url ? api.get(url).then(setData).catch((e) => toast(e.message, 'error')) : null), [url, toast]);
  useEffect(() => { setData(null); load(); }, [load]);
  return [data, load];
}

const GOOD = ['auto_pass', 'manual_pass', 'approved', 'archived', 'ok'];
const BAD = ['failed', 'blocked', 'Blocked pending resolution', 'Potential match detected', 'rejected'];
export const LABEL = { auto_pass: 'Automated check passed', manual_pass: 'Manual check passed', failed: 'Failed', na: 'Not applicable', not_validated: 'Not yet validated', manual_required: 'Manual review required' };
export const Status = ({ value }) => <span className={`std-status ${GOOD.includes(value) ? 'good' : BAD.includes(value) ? 'bad' : 'todo'}`}>{LABEL[value] || value}</span>;

/** A form from a field list: [[key, label, type or options]]. */
export function Form({ fields, value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <div className="grid2">
      {fields.map(([k, label, type]) => (
        <Field key={k} label={label}>
          {Array.isArray(type) ? <select value={value[k] || ''} onChange={(e) => set(k, e.target.value)}><option value="">—</option>{type.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}</select>
            : type === 'area' ? <textarea rows={2} value={value[k] || ''} onChange={(e) => set(k, e.target.value)} />
              : <input type={type || 'text'} value={value[k] || ''} onChange={(e) => set(k, e.target.value)} />}
        </Field>
      ))}
    </div>
  );
}

export function DirectionPicker({ styles, value, onChange }) {
  const sec = value.secondary || [];
  return (
    <div className="std-styles">
      {styles.map((d) => (
        <div key={d.id} className={`std-style ${value.primary === d.id ? 'primary' : sec.includes(d.id) ? 'secondary' : ''}`}>
          <b>{d.name}</b><small className="muted">{d.summary}</small>
          <div className="row">
            <button className={`btn tiny ${value.primary === d.id ? 'on' : ''}`} onClick={() => onChange({ ...value, primary: d.id, secondary: sec.filter((x) => x !== d.id) })}>Primary</button>
            <button className={`btn tiny ${sec.includes(d.id) ? 'on' : ''}`} disabled={value.primary === d.id} onClick={() => onChange({ ...value, secondary: sec.includes(d.id) ? sec.filter((x) => x !== d.id) : [...sec, d.id] })}>Also</button>
          </div>
        </div>
      ))}
    </div>
  );
}
