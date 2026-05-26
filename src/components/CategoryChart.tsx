'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { CategoryBreakdown } from '@/lib/parseLeads';

const CYBER_COLORS = ['#000000', '#222222', '#444444', '#666666', '#888888', '#AAAAAA'];

interface Props { data: CategoryBreakdown[]; }

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: CategoryBreakdown }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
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
      <div style={{ fontWeight: 900, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{d.name}</div>
      <div style={{ color: '#4A4A4A', fontWeight: 700 }}>
        Volume: <span style={{ color: '#000000', fontWeight: 900 }}>{d.count.toLocaleString()}</span> ({d.percentage}%)
      </div>
    </div>
  );
};

export default function CategoryChart({ data }: Props) {
  const chartData = data.filter(d => d.name).map((d, i) => ({ ...d, color: CYBER_COLORS[i % CYBER_COLORS.length] }));
  const totalLeads = data.reduce((a, b) => a + b.count, 0);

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>Demographics</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Role Distribution</div>
        </div>
        <div style={{
          fontSize: 11,
          color: '#000000',
          background: '#00CC66',
          border: '2px solid #000000',
          padding: '4px 10px',
          borderRadius: 0,
          fontWeight: 800,
          boxShadow: '2px 2px 0px #000000'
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
                {chartData.map((e, i) => <Cell key={i} fill={e.color} stroke="#000000" strokeWidth={2.5} />)}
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
            <div style={{ fontSize: 24, fontWeight: 900, color: '#000000', fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>
              {totalLeads.toLocaleString()}
            </div>
            <div style={{ fontSize: 9, color: '#000000', marginTop: 3, letterSpacing: '0.12em', fontWeight: 900 }}>POOL</div>
          </div>
        </div>

        {/* Legend bars list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 220 }}>
          {chartData.map((item, i) => (
            <div key={item.name} style={{
              background: '#FCFCF9',
              border: '2px solid #000000',
              padding: '8px 12px',
              borderRadius: 0,
              boxShadow: '2px 2px 0px #000000',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, border: '1.5px solid #000000', background: item.color }} />
                  <span style={{ fontSize: 12, color: '#000000', fontWeight: 800 }}>{item.name}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif" }}>{item.count.toLocaleString()}</span>
                  <span style={{ fontSize: 10, color: '#4A4A4A', minWidth: 32, textAlign: 'right', fontWeight: 800 }}>{item.percentage}%</span>
                </div>
              </div>

              {/* Glowing progress tracks */}
              <div style={{ height: 6, background: '#FFFFFF', border: '1.5px solid #000000', borderRadius: 0, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.percentage}%`, background: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
