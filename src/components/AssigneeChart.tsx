'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { AssigneeStats } from '@/lib/parseLeads';

interface Props { data: AssigneeStats[]; showDetails?: boolean; }

const CYBER_COLORS = ['#00A3FF', '#B55FE6', '#00E5A3', '#FFB800', '#FF5B84', '#00F0FF'];
const CAT_LABELS = ['Compliance', 'Leadership', 'Engineering', 'Sales', 'Research', 'Other'];

const Tip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; fill: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ 
      background: 'rgba(10, 20, 38, 0.95)', 
      border: '1px solid rgba(255,255,255,0.08)', 
      borderRadius: 12, 
      padding: '10px 14px', 
      fontSize: 12,
      boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      color: '#ffffff',
      minWidth: 160
    }}>
      <div style={{ fontWeight: 700, marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 3 }}>
          <span style={{ color: '#A0AEC0' }}>{p.name}</span>
          <span style={{ color: p.fill, fontWeight: 700 }}>{p.value?.toLocaleString()}</span>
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

  const userAccents = ['#00A3FF', '#B55FE6', '#00E5A3'];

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
        <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Workload</div>
        <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Team Allocations</div>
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
              borderRadius: 14, 
              background: 'rgba(255,255,255,0.01)', 
              border: '1px solid rgba(255,255,255,0.03)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ 
                    width: 32, 
                    height: 32, 
                    borderRadius: '50%', 
                    background: accent, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: 13, 
                    fontWeight: 800, 
                    color: '#ffffff',
                    boxShadow: `0 0 10px ${accent}40`,
                  }}>
                    {a.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>{a.name}</div>
                    <div style={{ fontSize: 10, color: '#6F8094', marginTop: 1 }}>{pct}% allocation split</div>
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: accent, fontFamily: "'Space Grotesk', sans-serif" }}>
                  {a.total.toLocaleString()}
                </div>
              </div>

              {/* Progress bar track */}
              <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: accent, borderRadius: 99, boxShadow: `0 0 6px ${accent}` }} />
              </div>

              {/* Categories mini list grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                {cats.map((v, i) => (
                  <div key={CAT_LABELS[i]} style={{ 
                    textAlign: 'center', 
                    padding: '6px 2px', 
                    borderRadius: 8, 
                    background: 'rgba(0,0,0,0.15)',
                    border: '1px solid rgba(255,255,255,0.02)',
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: CYBER_COLORS[i % CYBER_COLORS.length] }}>{v.toLocaleString()}</div>
                    <div style={{ fontSize: 8, color: '#6F8094', marginTop: 2, textTransform: 'uppercase', fontWeight: 700 }}>{CAT_LABELS[i].substring(0, 4)}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stacked Chart container */}
      <div style={{ height: 152 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 0, right: 10, bottom: 0, left: -25 }}>
            <XAxis dataKey="name" tick={{ fill: '#6F8094', fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: 600 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4A5568', fontSize: 11, fontFamily: 'Plus Jakarta Sans' }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            {CAT_LABELS.map((cat, i) => (
              <Bar 
                key={cat} 
                dataKey={cat} 
                stackId="a" 
                fill={CYBER_COLORS[i % CYBER_COLORS.length]} 
                radius={i === CAT_LABELS.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} 
                maxBarSize={44} 
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
