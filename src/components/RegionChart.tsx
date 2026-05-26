'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { RegionData } from '@/lib/parseLeads';

interface Props { 
  data: RegionData[]; 
  showDetails?: boolean; 
}

const FLAGS: Record<string, string> = { 'US': '🇺🇸', 'India': '🇮🇳', 'Unknown': '🌐', 'NONE': '—' };
const CYBER_COLORS = ['#000000', '#222222', '#444444', '#666666'];

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: RegionData & { pct: number } }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const flag = FLAGS[d.region] || '🌐';
  return (
    <div style={{ 
      background: '#FFFFFF', 
      border: '2.5px solid #000000', 
      borderRadius: 0, 
      padding: '10px 14px', 
      fontSize: 12,
      boxShadow: '4px 4px 0px #000000',
      color: '#000000'
    }}>
      <div style={{ fontWeight: 900, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>
        {flag} {d.region}
      </div>
      <div style={{ color: '#4A4A4A', fontWeight: 700 }}>
        Volume: <span style={{ color: '#000000', fontWeight: 900 }}>{d.count.toLocaleString()} leads</span> ({d.pct}%)
      </div>
    </div>
  );
};

export default function RegionChart({ data }: Props) {
  const total = data.reduce((a, b) => a + b.count, 0);

  const chartData = data.map((item, i) => {
    const pct = total ? Math.round((item.count / total) * 100) : 0;
    const flag = FLAGS[item.region] || '🌐';
    return {
      ...item,
      regionLabel: `${flag} ${item.region}`,
      pct,
      fill: CYBER_COLORS[i % CYBER_COLORS.length]
    };
  });

  return (
    <div 
      style={{ 
        padding: '24px 28px',
        background: '#FFFFFF',
        border: '2.5px solid #000000',
        borderRadius: 0,
        boxShadow: '5px 5px 0px #000000',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translate(-2px, -2px)';
        e.currentTarget.style.boxShadow = '7px 7px 0px #000000';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translate(0, 0)';
        e.currentTarget.style.boxShadow = '5px 5px 0px #000000';
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>Locations</div>
        <div style={{ fontSize: 18, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Region Distribution</div>
      </div>

      {/* Vertical Bar Chart Standing Tall */}
      <div style={{ height: 180, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -25 }}>
            <XAxis 
              dataKey="regionLabel" 
              tick={{ fill: '#000000', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: 800 }} 
              axisLine={{ stroke: '#000000', strokeWidth: 2.5 }} 
              tickLine={{ stroke: '#000000', strokeWidth: 2 }}
            />
            <YAxis 
              tick={{ fill: '#000000', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: 800 }} 
              axisLine={{ stroke: '#000000', strokeWidth: 2.5 }} 
              tickLine={{ stroke: '#000000', strokeWidth: 2 }}
            />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
            <Bar 
              dataKey="count" 
              stroke="#000000" 
              strokeWidth={2.5} 
              maxBarSize={44}
            >
              {chartData.map((entry, index) => (
                <path 
                  key={`bar-${index}`} 
                  fill={entry.fill}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Grid Summary Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {data.slice(0, 4).map((item, i) => {
          const pct = Math.round((item.count / total) * 100);
          const flag = FLAGS[item.region] || '🌐';
          
          return (
            <div key={item.region} style={{ 
              padding: '12px', 
              borderRadius: 0, 
              background: '#FFFFFF', 
              border: `2px solid #000000`,
              boxShadow: '2px 2px 0px #000000',
              textAlign: 'center' 
            }}>
              <div style={{ fontSize: 16, marginBottom: 2 }}>{flag}</div>
              <div style={{ 
                fontSize: 18, 
                fontWeight: 900, 
                color: '#000000', 
                fontFamily: "'Outfit', sans-serif", 
                letterSpacing: '-0.02em' 
              }}>
                {pct}%
              </div>
              <div style={{ fontSize: 10, color: '#4A4A4A', marginTop: 2, fontWeight: 800 }}>{item.region}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
