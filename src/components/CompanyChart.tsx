'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { CompanyData } from '@/lib/parseLeads';

interface Props { 
  data: CompanyData[]; 
  showAll?: boolean; 
}

const MODERN_COLORS = ['#2563EB', '#7C3AED', '#059669', '#EA580C', '#E11D48', '#D97706'];

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: CompanyData }[] }) => {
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
      <div style={{ fontWeight: 700, marginBottom: 4, fontFamily: "'Inter', sans-serif" }}>{d.company}</div>
      <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
        Volume: <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{d.count.toLocaleString()} leads</span>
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
    fill: MODERN_COLORS[i % MODERN_COLORS.length]
  }));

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>Orgs</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.01em' }}>Top Companies Volume</div>
        </div>
        <div style={{ 
          fontSize: 11, 
          color: 'var(--color-accent-blue)', 
          background: 'rgba(37, 99, 235, 0.1)',
          border: '1px solid rgba(37, 99, 235, 0.2)',
          padding: '4px 10px',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
        }}>
          Top {display.length} Orgs
        </div>
      </div>

      {/* Vertical Bar Chart */}
      <div style={{ height: 260, marginBottom: !showAll ? 24 : 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 20, left: -25 }}>
            <XAxis 
              dataKey="company" 
              tick={{ fill: 'var(--text-dimmed)', fontSize: 10, fontFamily: "'Inter', sans-serif", fontWeight: 500 }} 
              axisLine={false} 
              tickLine={false}
              interval={0}
              angle={-25}
              textAnchor="end"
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
              maxBarSize={32}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top 3 highlights cards */}
      {!showAll && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {data.slice(0, 3).map((co, i) => {
            const color = MODERN_COLORS[i % MODERN_COLORS.length];
            return (
              <div key={co.company} style={{ 
                padding: '16px 12px', 
                borderRadius: 'var(--radius-lg)', 
                background: 'var(--bg-tertiary)',
                border: 'var(--border-main)',
                textAlign: 'center' 
              }}>
                <div style={{ 
                  fontSize: 10, 
                  color: 'var(--text-dimmed)', 
                  letterSpacing: '0.05em', 
                  textTransform: 'uppercase', 
                  marginBottom: 6,
                  fontWeight: 600,
                }}>
                  Rank #{i + 1}
                </div>
                <div style={{ 
                  fontSize: 24, 
                  fontWeight: 800, 
                  color: 'var(--text-main)', 
                  fontFamily: "'Inter', sans-serif", 
                  letterSpacing: '-0.02em',
                }}>
                  {co.count}
                </div>
                <div style={{ 
                  fontSize: 12, 
                  color: 'var(--text-muted)', 
                  marginTop: 4, 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis', 
                  whiteSpace: 'nowrap',
                  fontWeight: 500,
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
