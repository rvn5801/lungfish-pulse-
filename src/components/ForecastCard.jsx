import { getLevel, LEVEL_META, KEY_VIRUSES, THRESHOLDS } from '../data/mockData';

function VirusRow({ virus, rpb }) {
  const level = getLevel(virus, rpb);
  const meta  = LEVEL_META[level];
  const key   = Object.keys(THRESHOLDS).find(k => virus.startsWith(k)) || 'default';
  const max   = THRESHOLDS[key].high * 1.5;
  const pct   = Math.min(100, (rpb / max) * 100);

  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
          {virus}
        </span>
        <span style={{ fontSize: 11, color: meta.color, fontWeight: 600, letterSpacing: '0.05em' }}>
          {meta.label}
        </span>
      </div>
      <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: meta.color,
          borderRadius: 2,
          transition: 'width 0.8s ease',
          opacity: 0.85
        }} />
      </div>
    </div>
  );
}

export function ForecastCard({ city, virusData, latestWeek, onClick, selected }) {
  // Find top virus by RPB this week
  const virusLevels = KEY_VIRUSES.map(v => ({
    virus: v,
    rpb: virusData?.[v]?.[latestWeek] || 0,
    level: getLevel(v, virusData?.[v]?.[latestWeek] || 0)
  })).sort((a, b) => b.rpb - a.rpb);

  const topLevel = virusLevels[0]?.level || 'minimal';
  const meta     = LEVEL_META[topLevel];
  const topCount = virusLevels.filter(v =>
    ['high', 'very_high'].includes(v.level)
  ).length;

  return (
    <div
      onClick={onClick}
      style={{
        background: selected
          ? `linear-gradient(135deg, ${meta.bg} 0%, rgba(15,20,30,0.95) 100%)`
          : 'rgba(15,20,30,0.7)',
        border: selected
          ? `1px solid ${meta.ring}`
          : '1px solid rgba(255,255,255,0.07)',
        borderRadius: 12,
        padding: '16px 18px',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        boxShadow: selected ? `0 0 24px ${meta.ring}` : 'none',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', letterSpacing: '0.02em' }}>
            {city}
          </div>
          {topCount > 0 && (
            <div style={{ fontSize: 10, color: meta.color, marginTop: 2, letterSpacing: '0.05em' }}>
              {topCount} virus{topCount > 1 ? 'es' : ''} elevated
            </div>
          )}
        </div>
        <div style={{
          fontSize: 11,
          fontWeight: 700,
          color: meta.color,
          background: meta.bg,
          border: `1px solid ${meta.ring}`,
          padding: '3px 8px',
          borderRadius: 20,
          letterSpacing: '0.08em',
          textTransform: 'uppercase'
        }}>
          {meta.label}
        </div>
      </div>

      {/* Top 4 viruses */}
      {virusLevels.slice(0, 4).map(({ virus, rpb }) => (
        <VirusRow key={virus} virus={virus} rpb={rpb} />
      ))}

      <div style={{ marginTop: 10, fontSize: 10, color: 'rgba(148,163,184,0.5)', letterSpacing: '0.03em' }}>
        Week of {latestWeek} · {KEY_VIRUSES.length} viruses monitored
      </div>
    </div>
  );
}
