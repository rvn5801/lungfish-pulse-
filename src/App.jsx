import { useState } from 'react';
import { useLungfishData } from './hooks/useLungfishData';
import { ForecastCard } from './components/ForecastCard';
import { TrendChart } from './components/TrendChart';
import { CITIES, KEY_VIRUSES, LEVEL_META, getLevel } from './data/mockData';

export default function App() {
  const { byCity, weeks, loading, source } = useLungfishData();
  const [view, setView]           = useState('forecast');
  const [selectedCity, setCity]   = useState(CITIES[4].name);
  const [selectedVirus, setVirus] = useState('Rhinovirus A');
  const latestWeek = weeks[weeks.length - 1] || '';

  if (loading) return (
    <div style={{height:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,background:'#080d14'}}>
      <div style={{width:8,height:8,borderRadius:'50%',background:'#4ade80'}} />
      <span style={{color:'#64748b',fontSize:13,fontFamily:'monospace',letterSpacing:'0.1em'}}>INITIALIZING SURVEILLANCE DATA</span>
    </div>
  );

  return (
    <div style={{minHeight:'100vh',background:'#080d14',color:'#e2e8f0',fontFamily:'"DM Mono","Fira Code","Courier New",monospace',position:'relative'}}>
      <div style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:0,backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.025) 2px,rgba(0,0,0,0.025) 4px)'}} />

      {/* Header */}
      <header style={{position:'relative',zIndex:1,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 32px',borderBottom:'1px solid rgba(255,255,255,0.05)',background:'rgba(8,13,20,0.95)'}}>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <span style={{fontSize:26}}>𓆞</span>
          <div>
            <div style={{fontSize:14,fontWeight:600,letterSpacing:'0.2em',color:'#e2e8f0'}}>LUNGFISH PULSE</div>
            <div style={{fontSize:9,color:'#475569',letterSpacing:'0.05em',marginTop:2}}>Wastewater pathogen surveillance · O'Connor Lab · UW–Madison</div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{fontSize:10,color:'#64748b',letterSpacing:'0.08em',padding:'4px 10px',border:'1px solid rgba(255,255,255,0.06)',borderRadius:4}}>
            <span style={{color: source==='mock' ? '#fb923c' : '#4ade80'}}>●</span>&nbsp;
            {source==='mock' ? 'DEMO' : 'LIVE'} · {latestWeek}
          </div>
          {['forecast','trends'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{fontSize:10,letterSpacing:'0.1em',padding:'6px 14px',border:`1px solid ${view===v?'rgba(255,255,255,0.15)':'transparent'}`,borderRadius:6,cursor:'pointer',fontFamily:'monospace',background:view===v?'rgba(255,255,255,0.08)':'transparent',color:view===v?'#e2e8f0':'#64748b',transition:'all 0.15s'}}>
              {v==='forecast' ? 'FORECAST' : 'TIME / SPACE'}
            </button>
          ))}
        </div>
      </header>

      {/* Forecast View */}
      {view==='forecast' && (
        <div style={{position:'relative',zIndex:1,maxWidth:1400,margin:'0 auto',padding:'32px'}}>
          <div style={{fontSize:9,letterSpacing:'0.2em',color:'#475569',marginBottom:20}}>
            PATHOGEN WEATHER · {latestWeek} · 13 SEWERSHEDS · CLICK CITY TO EXPLORE TREND
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:12}}>
            {CITIES.map(city => (
              <ForecastCard key={city.id} city={city.name} virusData={byCity[city.name]}
                latestWeek={latestWeek} selected={selectedCity===city.name}
                onClick={() => { setCity(city.name); setView('trends'); }} />
            ))}
          </div>
        </div>
      )}

      {/* Trends View */}
      {view==='trends' && (
        <div style={{position:'relative',zIndex:1,maxWidth:1400,margin:'0 auto',padding:'32px'}}>
          <div style={{display:'grid',gridTemplateColumns:'210px 1fr',gap:24,alignItems:'start'}}>

            {/* Left controls */}
            <div style={{position:'sticky',top:32}}>
              <div style={{fontSize:9,letterSpacing:'0.2em',color:'#475569',marginBottom:10}}>PATHOGEN</div>
              <div style={{display:'flex',flexDirection:'column',gap:2,marginBottom:20}}>
                {KEY_VIRUSES.map(v => {
                  const rpb = byCity[selectedCity]?.[v]?.[latestWeek] || 0;
                  const meta = LEVEL_META[getLevel(v, rpb)];
                  return (
                    <button key={v} onClick={() => setVirus(v)} style={{display:'flex',alignItems:'center',padding:'7px 10px',border:`1px solid ${selectedVirus===v?meta.ring:'rgba(255,255,255,0.04)'}`,borderRadius:6,cursor:'pointer',fontSize:10,fontFamily:'monospace',textAlign:'left',transition:'all 0.15s',background:selectedVirus===v?meta.bg:'transparent',color:selectedVirus===v?meta.color:'#64748b'}}>
                      <span style={{fontSize:8,marginRight:6,color:meta.color}}>●</span>{v}
                    </button>
                  );
                })}
              </div>

              <div style={{fontSize:9,letterSpacing:'0.2em',color:'#475569',marginBottom:10}}>CITY</div>
              <div style={{display:'flex',flexDirection:'column',gap:1}}>
                {CITIES.map(city => {
                  const rpb = byCity[city.name]?.[selectedVirus]?.[latestWeek] || 0;
                  const meta = LEVEL_META[getLevel(selectedVirus, rpb)];
                  return (
                    <button key={city.id} onClick={() => setCity(city.name)} style={{padding:'6px 10px',borderLeft:`2px solid ${selectedCity===city.name?meta.color:'transparent'}`,background:'transparent',cursor:'pointer',fontSize:10,fontFamily:'monospace',textAlign:'left',transition:'all 0.15s',color:selectedCity===city.name?meta.color:'#64748b'}}>
                      {city.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chart */}
            <div style={{background:'rgba(15,20,30,0.6)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,padding:24}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20}}>
                <div>
                  <div style={{fontSize:17,fontWeight:600,color:'#e2e8f0',letterSpacing:'0.05em'}}>{selectedVirus}</div>
                  <div style={{fontSize:10,color:'#475569',marginTop:4,letterSpacing:'0.04em'}}>{selectedCity} · 12-week wastewater signal · reads per billion (RPB)</div>
                </div>
                <button onClick={() => setView('forecast')} style={{fontSize:9,letterSpacing:'0.1em',padding:'6px 12px',border:'1px solid rgba(255,255,255,0.1)',borderRadius:4,background:'transparent',color:'#64748b',cursor:'pointer',fontFamily:'monospace'}}>
                  ← FORECAST
                </button>
              </div>
              <TrendChart byCity={byCity} weeks={weeks} selectedVirus={selectedVirus} selectedCity={selectedCity} onCitySelect={setCity} />
              <div style={{marginTop:12,fontSize:10,color:'#334155',letterSpacing:'0.03em',lineHeight:1.6}}>
                Gray lines = all 13 monitored cities. Highlighted = {selectedCity}. Click any city label to compare. Data reflects samples ~2 weeks prior to publication.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{position:'relative',zIndex:1,display:'flex',gap:12,justifyContent:'center',padding:'16px 32px',borderTop:'1px solid rgba(255,255,255,0.04)',fontSize:10,color:'#334155',letterSpacing:'0.05em',flexWrap:'wrap'}}>
        <span>Data: Lungfish · O'Connor Lab · UW–Madison</span>
        <span>·</span>
        <span>RPB thresholds from Lungfish documentation</span>
        <span>·</span>
        <span style={{color:'#fb923c'}}>{source==='mock' ? 'Demo mode — connect live CSV for production' : 'Live data'}</span>
      </footer>
    </div>
  );
}
