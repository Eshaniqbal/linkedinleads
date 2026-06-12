'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { RegionData } from '@/lib/parseLeads';

interface Props { 
  data: RegionData[]; 
  showDetails?: boolean; 
}

const FLAGS: Record<string, string> = { 'US': '🇺🇸', 'India': '🇮🇳', 'Unknown': '🌐', 'NONE': '—' };
const MODERN_COLORS = ['#2563EB', '#7C3AED', '#059669', '#EA580C'];

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: RegionData & { pct: number } }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const flag = FLAGS[d.region] || '🌐';
  return (
    <div style={{ 
      background: 'var(--bg-secondary)', 
      border: 'var(--border-main)', 
      borderRadius: 'var(--radius-md)', 
      padding: '10px 14px', 
      fontSize: 12,
      boxShadow: 'var(--shadow-md)',
      color: 'var(--text-main)'
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4, fontFamily: "'Inter', sans-serif" }}>
        {flag} {d.region}
      </div>
      <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
        Volume: <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{d.count.toLocaleString()} leads</span> ({d.pct}%)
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
      fill: MODERN_COLORS[i % MODERN_COLORS.length]
    };
  });

  return (
    <div 
      style={{ 
        padding: '24px 28px',
        background: 'var(--bg-secondary)',
        border: 'var(--border-main)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>Locations</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.01em' }}>Region Distribution</div>
      </div>

      {/* Vertical Bar Chart */}
      <div style={{ height: 180, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -25 }}>
            <XAxis 
              dataKey="regionLabel" 
              tick={{ fill: 'var(--text-dimmed)', fontSize: 11, fontFamily: 'Inter', fontWeight: 500 }} 
              axisLine={false} 
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: 'var(--text-dimmed)', fontSize: 10, fontFamily: 'Inter', fontWeight: 500 }} 
              axisLine={false} 
              tickLine={false}
            />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
            <Bar 
              dataKey="count" 
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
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
              borderRadius: 'var(--radius-md)', 
              background: 'var(--bg-tertiary)', 
              border: 'var(--border-main)',
              textAlign: 'center' 
            }}>
              <div style={{ fontSize: 16, marginBottom: 2 }}>{flag}</div>
              <div style={{ 
                fontSize: 18, 
                fontWeight: 700, 
                color: 'var(--text-main)', 
                fontFamily: "'Inter', sans-serif", 
                letterSpacing: '-0.02em' 
              }}>
                {pct}%
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontWeight: 500 }}>{item.region}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
