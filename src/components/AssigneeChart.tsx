'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { AssigneeStats } from '@/lib/parseLeads';

interface Props { data: AssigneeStats[]; showDetails?: boolean; }

const MODERN_COLORS = ['#2563EB', '#7C3AED', '#059669', '#EA580C', '#E11D48', '#D97706'];
const CAT_LABELS = ['Compliance', 'Leadership', 'Engineering', 'Sales', 'Research', 'Other'];

const Tip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; fill: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ 
      background: 'var(--bg-secondary)', 
      border: 'var(--border-main)', 
      borderRadius: 'var(--radius-md)', 
      padding: '12px 16px', 
      fontSize: 12,
      boxShadow: 'var(--shadow-md)',
      color: 'var(--text-main)',
      minWidth: 180
    }}>
      <div style={{ fontWeight: 700, marginBottom: 8, fontFamily: "'Inter', sans-serif" }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 4 }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{p.name}</span>
          <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function AssigneeChart({ data }: Props) {
  const totalAll = data.reduce((a, b) => a + b.total, 0);

  const chartData = data.map(d => ({
    name: d.name.split(' ')[0],
    fullName: d.name,
    'Compliance': d.compliance,
    'Leadership': d.executive,
    'Engineering': d.engineering,
    'Sales': d.sales,
    'Research': d.research,
    'Other': d.uncategorized,
    total: d.total,
  }));

  const userAccents = ['#2563EB', '#7C3AED', '#059669'];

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
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>Workload</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.01em' }}>Team Allocations</div>
      </div>

      {/* Team detail rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
        {data.map((a, idx) => {
          const pct = Math.round((a.total / totalAll) * 100);
          const accent = userAccents[idx % userAccents.length];
          const cats = [a.compliance, a.executive, a.engineering, a.sales, a.research, a.uncategorized];
          
          return (
            <div key={a.name} style={{ 
              padding: '16px', 
              borderRadius: 'var(--radius-lg)', 
              background: 'var(--bg-tertiary)', 
              border: 'var(--border-main)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ 
                    width: 32, 
                    height: 32, 
                    borderRadius: 'var(--radius-md)',
                    background: accent, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: 13, 
                    fontWeight: 700, 
                    color: '#ffffff',
                  }}>
                    {a.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-main)' }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1, fontWeight: 500 }}>{pct}% workload allocation</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif" }}>
                  {a.total.toLocaleString()}
                </div>
              </div>

              {/* Progress bar track */}
              <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: accent, borderRadius: 3 }} />
              </div>

              {/* Categories mini list grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                {cats.map((v, i) => (
                  <div key={CAT_LABELS[i]} style={{ 
                    textAlign: 'center', 
                    padding: '6px 2px', 
                    borderRadius: 'var(--radius-sm)', 
                    background: 'var(--bg-secondary)',
                    border: 'var(--border-main)',
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-main)' }}>{v.toLocaleString()}</div>
                    <div style={{ fontSize: 8, color: 'var(--text-dimmed)', marginTop: 2, textTransform: 'uppercase', fontWeight: 600 }}>{CAT_LABELS[i].substring(0, 4)}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stacked Chart container */}
      <div style={{ height: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 0, right: 10, bottom: 0, left: -25 }}>
            <XAxis dataKey="name" tick={{ fill: 'var(--text-dimmed)', fontSize: 11, fontFamily: 'Inter', fontWeight: 500 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-dimmed)', fontSize: 10, fontFamily: 'Inter', fontWeight: 500 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
            {CAT_LABELS.map((cat, i) => (
              <Bar 
                key={cat} 
                dataKey={cat} 
                stackId="a" 
                fill={MODERN_COLORS[i % MODERN_COLORS.length]} 
                maxBarSize={32} 
                radius={i === CAT_LABELS.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
