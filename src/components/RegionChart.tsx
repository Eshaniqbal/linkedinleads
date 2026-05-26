'use client';
import type { RegionData } from '@/lib/parseLeads';

interface Props { 
  data: RegionData[]; 
  showDetails?: boolean; 
}

const FLAGS: Record<string, string> = { 'US': '🇺🇸', 'India': '🇮🇳', 'Unknown': '🌐', 'NONE': '—' };
const CYBER_COLORS = ['#00A3FF', '#B55FE6', '#00E5A3', '#FFB800'];

export default function RegionChart({ data }: Props) {
  const total = data.reduce((a, b) => a + b.count, 0);

  return (
    <div style={{ 
      background: 'rgba(11, 22, 40, 0.6)', 
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.05)',
      borderRadius: 20, 
      padding: '24px 28px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Locations</div>
        <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Region Distribution</div>
      </div>

      {/* Region Split Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
        {data.map((item, i) => {
          const pct = Math.round((item.count / total) * 100);
          const flag = FLAGS[item.region] || '🌐';
          const color = CYBER_COLORS[i % CYBER_COLORS.length];
          
          return (
            <div key={item.region}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ 
                    width: 28, 
                    height: 28, 
                    borderRadius: 8, 
                    background: 'rgba(255,255,255,0.02)', 
                    border: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: 14
                  }}>
                    {flag}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>{item.region}</div>
                    <div style={{ fontSize: 10, color: '#6F8094' }}>{item.count.toLocaleString()} leads</div>
                  </div>
                </div>
                <div style={{ 
                  fontSize: 20, 
                  fontWeight: 800, 
                  color: color, 
                  fontFamily: "'Space Grotesk', sans-serif", 
                  letterSpacing: '-0.02em' 
                }}>
                  {pct}%
                </div>
              </div>
              
              {/* Progress Bar Track */}
              <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, boxShadow: `0 0 6px ${color}80` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid Summary Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {data.slice(0, 4).map((item, i) => {
          const pct = Math.round((item.count / total) * 100);
          const flag = FLAGS[item.region] || '🌐';
          const color = CYBER_COLORS[i % CYBER_COLORS.length];
          
          return (
            <div key={item.region} style={{ 
              padding: '12px', 
              borderRadius: 12, 
              background: 'rgba(255,255,255,0.01)', 
              border: '1px solid rgba(255,255,255,0.03)',
              textAlign: 'center' 
            }}>
              <div style={{ fontSize: 16, marginBottom: 2 }}>{flag}</div>
              <div style={{ 
                fontSize: 18, 
                fontWeight: 800, 
                color: '#ffffff', 
                fontFamily: "'Space Grotesk', sans-serif", 
                letterSpacing: '-0.02em' 
              }}>
                {pct}%
              </div>
              <div style={{ fontSize: 10, color: '#6F8094', marginTop: 2, fontWeight: 700 }}>{item.region}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
