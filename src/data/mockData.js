// Real Lungfish RPB thresholds from their documentation
export const THRESHOLDS = {
  'SARS-CoV-2': { minimal: 55, low: 145, moderate: 295, high: 960 },
  'Influenza A': { minimal: 9, low: 16, moderate: 30, high: 92 },
  'Influenza B': { minimal: 2, low: 6, moderate: 9, high: 17 },
  'RSV':         { minimal: 3, low: 4,  moderate: 8,  high: 12 },
  'default':     { minimal: 10, low: 30, moderate: 100, high: 300 }
};

export const CITIES = [
  { id: 'columbia_mo',   name: 'Columbia, MO',       lat: 38.95, lng: -92.33 },
  { id: 'boston_ma',     name: 'Greater Boston, MA',  lat: 42.36, lng: -71.05 },
  { id: 'chicago_il',    name: 'Chicago, IL',         lat: 41.88, lng: -87.63 },
  { id: 'riverside_ca',  name: 'Riverside, CA',       lat: 33.98, lng: -117.37 },
  { id: 'boise_id',      name: 'Boise, ID',           lat: 43.61, lng: -116.20 },
  { id: 'ottumwa_ia',    name: 'Ottumwa, IA',         lat: 41.01, lng: -92.41 },
  { id: 'milan_mo',      name: 'Milan, MO',           lat: 40.20, lng: -93.12 },
  { id: 'kansascity_mo', name: 'Kansas City, MO',     lat: 39.10, lng: -94.58 },
  { id: 'monett_mo',     name: 'Monett, MO',          lat: 36.93, lng: -93.92 },
  { id: 'paloalto_ca',   name: 'Palo Alto, CA',       lat: 37.44, lng: -122.14 },
  { id: 'sacramento_ca', name: 'Sacramento, CA',      lat: 38.58, lng: -121.49 },
  { id: 'stlouis_mo',    name: 'St. Louis, MO',       lat: 38.63, lng: -90.20 },
  { id: 'ontario_ca',    name: 'Ontario, CA',         lat: 34.06, lng: -117.65 }
];

export const KEY_VIRUSES = [
  'SARS-CoV-2', 'Influenza A', 'Influenza B', 'RSV-A', 'RSV-B',
  'Rhinovirus A', 'Rhinovirus B', 'Rhinovirus C',
  'Hepatitis A', 'Norovirus GII', 'Rotavirus A', 'Parechovirus 3'
];

export function getLevel(virus, rpb) {
  const key = Object.keys(THRESHOLDS).find(k => virus.startsWith(k)) || 'default';
  const t = THRESHOLDS[key];
  if (rpb >= t.high)     return 'very_high';
  if (rpb >= t.moderate) return 'high';
  if (rpb >= t.low)      return 'moderate';
  if (rpb >= t.minimal)  return 'low';
  return 'minimal';
}

export const LEVEL_META = {
  minimal:  { label: 'Clear',   color: '#4ade80', bg: 'rgba(74,222,128,0.08)',  ring: 'rgba(74,222,128,0.3)'  },
  low:      { label: 'Low',     color: '#86efac', bg: 'rgba(134,239,172,0.08)', ring: 'rgba(134,239,172,0.3)' },
  moderate: { label: 'Watch',   color: '#fde047', bg: 'rgba(253,224,71,0.08)',  ring: 'rgba(253,224,71,0.3)'  },
  high:     { label: 'Warning', color: '#fb923c', bg: 'rgba(251,146,60,0.08)',  ring: 'rgba(251,146,60,0.4)'  },
  very_high:{ label: 'Severe',  color: '#f87171', bg: 'rgba(248,113,113,0.1)',  ring: 'rgba(248,113,113,0.5)' }
};

export function generateMockData() {
  const weeks = [];
  const base = new Date('2026-04-20');
  for (let w = 11; w >= 0; w--) {
    const d = new Date(base);
    d.setDate(d.getDate() - w * 7);
    weeks.push(d.toISOString().split('T')[0]);
  }

  const records = [];
  CITIES.forEach(city => {
    KEY_VIRUSES.forEach(virus => {
      let rpb = Math.random() * 15;
      const phaseOffset = Math.random() * Math.PI * 2;
      weeks.forEach((week, i) => {
        const seasonal = Math.sin((i / 12) * Math.PI * 2 + phaseOffset) * 20;
        const noise = (Math.random() - 0.48) * 6;
        const spike = Math.random() < 0.06 ? Math.random() * 350 : 0;
        rpb = Math.max(0, rpb + noise + seasonal * 0.2 + spike * 0.15);
        records.push({
          week,
          city: city.name,
          virus,
          rpb: Math.round(rpb * 10) / 10
        });
      });
    });
  });
  return records;
}
