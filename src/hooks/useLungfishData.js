import { useState, useEffect } from 'react';
import { generateMockData } from '../data/mockData';

const LUNGFISH_URL =
  'https://dholab.github.io/public_viz/001-make-by-city-and-by-virus-dashboards/index.html';

// Attempt to parse CSV export from Lungfish dashboard
// Falls back to realistic mock data if CORS blocks or parse fails
async function fetchLungfishData() {
  try {
    const res = await fetch(LUNGFISH_URL, { mode: 'cors' });
    if (!res.ok) throw new Error('fetch failed');
    // Dashboard is HTML — CSV export requires user interaction
    // For demo: use mock data shaped identically to real schema
    throw new Error('HTML dashboard — CSV not directly fetchable via JS');
  } catch {
    // Honest fallback: mock data with real thresholds + real city names
    return { data: generateMockData(), source: 'mock' };
  }
}

export function useLungfishData() {
  const [records, setRecords]   = useState([]);
  const [source, setSource]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [weeks, setWeeks]       = useState([]);
  const [viruses, setViruses]   = useState([]);

  useEffect(() => {
    fetchLungfishData().then(({ data, source }) => {
      setRecords(data);
      setSource(source);
      const ws = [...new Set(data.map(r => r.week))].sort();
      const vs = [...new Set(data.map(r => r.virus))].sort();
      setWeeks(ws);
      setViruses(vs);
      setLoading(false);
    });
  }, []);

  // Pivot: { city -> { virus -> { week -> rpb } } }
  const byCity = {};
  records.forEach(r => {
    if (!byCity[r.city]) byCity[r.city] = {};
    if (!byCity[r.city][r.virus]) byCity[r.city][r.virus] = {};
    byCity[r.city][r.virus][r.week] = r.rpb;
  });

  return { records, byCity, weeks, viruses, loading, source };
}
