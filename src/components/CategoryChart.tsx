'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { CategoryBreakdown } from '@/lib/parseLeads';

// Cyberpunk Palette - Neon Glows
const CYBER_COLORS = ['#00A3FF', '#B55FE6', '#00E5A3', '#FFB800', '#FF5B84', '#00F0FF'];

interface Props { data: CategoryBreakdown[]; }

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: CategoryBreakdown }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ 
      background: 'rgba(10, 20, 38, 0.95)', 
      border: '1px solid rgba(255,255,255,0.08)', 
      borderRadius: 12, 
      padding: '10px 14px', 
      fontSize: 12,
      boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      color: '#ffffff'
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{d.name}</div>
      <div style={{ color: '#A0AEC0' }}>
        Volume: <span style={{ color: '#ffffff', fontWeight: 600 }}>{d.count.toLocaleString()}</span> ({d.percentage}%)
      </div>
    </div>
  );
};

export default function CategoryChart({ data }: Props) {
  const chartData = data.filter(d => d.name).map((d, i) => ({ ...d, color: CYBER_COLORS[i % CYBER_COLORS.length] }));
  const totalLeads = data.reduce((a, b) => a + b.count, 0);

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
        <div style={{ width: 172, height: 172, flexShrink: 0, position: 'relative' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie 
                data={chartData} 
                cx="50%" 
                cy="50%" 
                innerRadius={54} 
                outerRadius={76} 
                paddingAngle={4} 
                dataKey="count" 
                startAngle={90} 
                endAngle={-270}
              >
                {chartData.map((e, i) => <Cell key={i} fill={e.color} stroke="rgba(11, 22, 40, 0.6)" strokeWidth={3} />)}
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
            <div style={{ fontSize: 22, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.02em', lineHeight: 1 }}>
              {totalLeads.toLocaleString()}
            </div>
            <div style={{ fontSize: 9, color: '#6F8094', marginTop: 3, letterSpacing: '0.08em', fontWeight: 800 }}>POOL</div>
          </div>
        </div>

        {/* Legend bars list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 200 }}>
          {chartData.map((item, i) => (
            <div key={item.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                  <span style={{ fontSize: 12, color: '#E2E8F0', fontWeight: 600 }}>{item.name}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif" }}>{item.count.toLocaleString()}</span>
                  <span style={{ fontSize: 11, color: '#6F8094', minWidth: 32, textAlign: 'right', fontWeight: 600 }}>{item.percentage}%</span>
                </div>
              </div>

              {/* Glowing progress tracks */}
              <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.percentage}%`, background: item.color, borderRadius: 99, boxShadow: `0 0 6px ${item.color}` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
