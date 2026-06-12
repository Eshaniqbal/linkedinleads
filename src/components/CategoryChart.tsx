'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { CategoryBreakdown } from '@/lib/parseLeads';

const MODERN_COLORS = ['#2563EB', '#7C3AED', '#059669', '#EA580C', '#E11D48', '#D97706'];

interface Props { data: CategoryBreakdown[]; }

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: CategoryBreakdown }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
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
      <div style={{ fontWeight: 700, marginBottom: 4, fontFamily: "'Inter', sans-serif" }}>{d.name}</div>
      <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
        Volume: <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{d.count.toLocaleString()}</span> ({d.percentage}%)
      </div>
    </div>
  );
};

export default function CategoryChart({ data }: Props) {
  const chartData = data.filter(d => d.name).map((d, i) => ({ ...d, color: MODERN_COLORS[i % MODERN_COLORS.length] }));
  const totalLeads = data.reduce((a, b) => a + b.count, 0);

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>Demographics</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.01em' }}>Role Distribution</div>
        </div>
        <div style={{
          fontSize: 11,
          color: 'var(--color-accent-mint)',
          background: 'rgba(5, 150, 105, 0.1)',
          border: '1px solid rgba(5, 150, 105, 0.2)',
          padding: '4px 10px',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
        }}>
          {chartData.length} categories
        </div>
      </div>

      <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Donut Area */}
        <div style={{ width: 180, height: 180, flexShrink: 0, position: 'relative' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie 
                data={chartData} 
                cx="50%" 
                cy="50%" 
                innerRadius={65} 
                outerRadius={85} 
                paddingAngle={4} 
                dataKey="count" 
                startAngle={90} 
                endAngle={-270}
              >
                {chartData.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
              </Pie>
              <Tooltip content={<Tip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* Center Info bubble */}
          <div style={{ 
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)',
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em', lineHeight: 1 }}>
              {totalLeads.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 4, letterSpacing: '0.05em', fontWeight: 600 }}>POOL</div>
          </div>
        </div>

        {/* Legend bars list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 220 }}>
          {chartData.map((item, i) => (
            <div key={item.name} style={{
              background: 'var(--bg-tertiary)',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: 'var(--border-main)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                  <span style={{ fontSize: 13, color: 'var(--text-main)', fontWeight: 600 }}>{item.name}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif" }}>{item.count.toLocaleString()}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 32, textAlign: 'right', fontWeight: 500 }}>{item.percentage}%</span>
                </div>
              </div>

              {/* Professional progress tracks */}
              <div style={{ height: 4, background: 'var(--bg-secondary)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.percentage}%`, background: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
