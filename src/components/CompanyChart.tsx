'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { CompanyData } from '@/lib/parseLeads';

interface Props { 
  data: CompanyData[]; 
  showAll?: boolean; 
}

const CYBER_COLORS = ['#000000', '#222222', '#444444', '#666666', '#888888', '#AAAAAA'];

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: CompanyData }[] }) => {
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
      <div style={{ fontWeight: 900, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{d.company}</div>
      <div style={{ color: '#4A4A4A', fontWeight: 700 }}>
        Volume: <span style={{ color: '#000000', fontWeight: 900 }}>{d.count.toLocaleString()} leads</span>
      </div>
    </div>
  );
};

export default function CompanyChart({ data, showAll }: Props) {
  const display = showAll ? data : data.slice(0, 10);

  const chartData = display.map((co, i) => ({
    company: co.company.length > 12 ? co.company.substring(0, 10) + '..' : co.company,
    fullName: co.company,
    count: co.count,
    fill: CYBER_COLORS[i % CYBER_COLORS.length]
  }));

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>Orgs</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Top Companies Volume</div>
        </div>
        <div style={{ 
          fontSize: 11, 
          color: '#FFFFFF', 
          background: '#000000',
          border: '2px solid #000000',
          padding: '4px 10px',
          borderRadius: 0,
          fontWeight: 800,
          boxShadow: '2px 2px 0px #000000',
        }}>
          Top {display.length} Orgs
        </div>
      </div>

      {/* Vertical Bar Chart Standing Tall */}
      <div style={{ height: 260, marginBottom: !showAll ? 24 : 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 20, left: -25 }}>
            <XAxis 
              dataKey="company" 
              tick={{ fill: '#000000', fontSize: 10, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800 }} 
              axisLine={{ stroke: '#000000', strokeWidth: 2.5 }} 
              tickLine={{ stroke: '#000000', strokeWidth: 2 }}
              interval={0}
              angle={-25}
              textAnchor="end"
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
              maxBarSize={38}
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

      {/* Top 3 High Contrast Highlights cards */}
      {!showAll && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {data.slice(0, 3).map((co, i) => {
            const color = CYBER_COLORS[i % CYBER_COLORS.length];
            return (
              <div key={co.company} style={{ 
                padding: '16px 12px', 
                borderRadius: 0, 
                background: '#FFFFFF',
                border: '2.5px solid #000000',
                boxShadow: '3px 3px 0px #000000',
                textAlign: 'center' 
              }}>
                <div style={{ 
                  fontSize: 8, 
                  color: '#4A4A4A', 
                  letterSpacing: '0.12em', 
                  textTransform: 'uppercase', 
                  marginBottom: 6,
                  fontWeight: 900,
                }}>
                  Rank #{i + 1}
                </div>
                <div style={{ 
                  fontSize: 24, 
                  fontWeight: 900, 
                  color: '#000000', 
                  fontFamily: "'Outfit', sans-serif", 
                  letterSpacing: '-0.03em',
                }}>
                  {co.count}
                </div>
                <div style={{ 
                  fontSize: 11, 
                  color: '#000000', 
                  marginTop: 4, 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis', 
                  whiteSpace: 'nowrap',
                  fontWeight: 800,
                }}>
                  {co.company}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
