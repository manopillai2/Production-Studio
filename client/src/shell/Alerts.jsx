// What needs attention across the studio: shown by the bell in the top bar and on Home.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export function useAlerts(refreshKey) {
  const [state, setState] = useState({ list: [], licensing: {}, error: false, loaded: false });
  const load = useCallback(async () => {
    try {
      const [o, licensing] = await Promise.all([api.get('/api/standards/overview'), api.get('/api/standards/licensing')]);
      const lacking = Object.values(licensing).filter((x) => x.missing > 0).length;
      const list = [
        ...(lacking ? [{ text: `Licensing data is missing in ${lacking} project(s).`, to: 'standards?tab=assets' }] : []),
        ...o.alerts.map((text) => ({ text, to: /incident/i.test(text) ? 'standards?tab=incidents' : /backup|copy|copies|snapshot|restore test/i.test(text) ? 'standards?tab=archive' : 'standards?tab=overview' })),
      ];
      setState({ list, licensing, error: false, loaded: true });
    } catch { setState((s) => ({ ...s, error: true })); }
  }, []);
  useEffect(() => { load(); }, [load, refreshKey]);
  return state;
}
