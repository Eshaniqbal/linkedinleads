'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { CategoryBreakdown } from '@/lib/parseLeads';

const CYBER_COLORS = ['#00A3FF', '#B55FE6', '#00E5A3', '#FFB800', '#FF5B84', '#00F0FF'];

interface Props { data: CategoryBreakdown[]; }

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: CategoryBreakdown }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ 
      background: 'rgba(10, 16, 28, 0.95)', 
      border: '1px solid rgba(255,255,255,0.06)', 
      borderRadius: 12, 
      padding: '10px 14px', 
      fontSize: 12,
      boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
      color: '#ffffff'
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{d.name}</div>
      <div style={{ color: '#6F8094' }}>
        Volume: <span style={{ color: '#ffffff', fontWeight: 700 }}>{d.count.toLocaleString()}</span> ({d.percentage}%)
      </div>
    </div>
  );
};

export default function CategoryChart({ data }: Props) {
  const chartData = data.filter(d => d.name).map((d, i) => ({ ...d, color: CYBER_COLORS[i % CYBER_COLORS.length] }));
  const totalLeads = data.reduce((a, b) => a + b.count, 0);

  return (
    <div 
      className="glass-panel"
      style={{ 
        padding: '24px 28px',
        border: '1px solid rgba(255, 255, 255, 0.03)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Demographics</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Role Distribution</div>
        </div>
        <div style={{
          fontSize: 11,
          color: '#00E5A3',
          background: 'rgba(0, 229, 163, 0.08)',
          border: '1px solid rgba(0, 229, 163, 0.15)',
          padding: '4px 10px',
          borderRadius: 8,
          fontWeight: 700,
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
                innerRadius={58} 
                outerRadius={80} 
                paddingAngle={4} 
                dataKey="count" 
                startAngle={90} 
                endAngle={-270}
              >
                {chartData.map((e, i) => <Cell key={i} fill={e.color} stroke="rgba(10, 16, 28, 0.95)" strokeWidth={2} />)}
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
            <div style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>
              {totalLeads.toLocaleString()}
            </div>
            <div style={{ fontSize: 9, color: '#6F8094', marginTop: 3, letterSpacing: '0.15em', fontWeight: 800 }}>POOL</div>
          </div>
        </div>

        {/* Legend bars list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 220 }}>
          {chartData.map((item, i) => (
            <div key={item.name} style={{
              background: 'rgba(255, 255, 255, 0.005)',
              border: '1px solid rgba(255, 255, 255, 0.01)',
              padding: '8px 12px',
              borderRadius: 10,
              transition: 'background 0.2s ease',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, boxShadow: `0 0 8px ${item.color}80` }} />
                  <span style={{ fontSize: 12, color: '#E2E8F0', fontWeight: 650 }}>{item.name}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif" }}>{item.count.toLocaleString()}</span>
                  <span style={{ fontSize: 10, color: '#6F8094', minWidth: 32, textAlign: 'right', fontWeight: 700 }}>{item.percentage}%</span>
                </div>
              </div>

              {/* Glowing progress tracks */}
              <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.percentage}%`, background: item.color, borderRadius: 99, boxShadow: `0 0 6px ${item.color}40` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
