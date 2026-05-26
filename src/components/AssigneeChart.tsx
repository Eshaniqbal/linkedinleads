'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { AssigneeStats } from '@/lib/parseLeads';

interface Props { data: AssigneeStats[]; showDetails?: boolean; }

const CYBER_COLORS = ['#000000', '#222222', '#444444', '#666666', '#888888', '#AAAAAA'];
const CAT_LABELS = ['Compliance', 'Leadership', 'Engineering', 'Sales', 'Research', 'Other'];

const Tip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; fill: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ 
      background: '#FFFFFF', 
      border: '2.5px solid #000000', 
      borderRadius: 0, 
      padding: '10px 14px', 
      fontSize: 12,
      boxShadow: '4px 4px 0px #000000',
      color: '#000000',
      minWidth: 160
    }}>
      <div style={{ fontWeight: 900, marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 3 }}>
          <span style={{ color: '#4A4A4A', fontWeight: 700 }}>{p.name}</span>
          <span style={{ color: '#000000', fontWeight: 900 }}>{p.value?.toLocaleString()}</span>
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

  const userAccents = ['#000000', '#333333', '#666666'];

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
        <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>Workload</div>
        <div style={{ fontSize: 18, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Team Allocations</div>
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
              borderRadius: 0, 
              background: '#FCFCF9', 
              border: '2.5px solid #000000',
              boxShadow: '3px 3px 0px #000000',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ 
                    width: 32, 
                    height: 32, 
                    border: '2px solid #000000',
                    background: accent, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: 13, 
                    fontWeight: 900, 
                    color: '#ffffff',
                    boxShadow: '2px 2px 0px #000000',
                  }}>
                    {a.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#000000' }}>{a.name}</div>
                    <div style={{ fontSize: 10, color: '#4A4A4A', marginTop: 1, fontWeight: 700 }}>{pct}% allocation split</div>
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif" }}>
                  {a.total.toLocaleString()}
                </div>
              </div>

              {/* Progress bar track */}
              <div style={{ height: 6, background: '#FFFFFF', border: '1.5px solid #000000', borderRadius: 0, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: accent }} />
              </div>

              {/* Categories mini list grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                {cats.map((v, i) => (
                  <div key={CAT_LABELS[i]} style={{ 
                    textAlign: 'center', 
                    padding: '6px 2px', 
                    borderRadius: 0, 
                    background: '#FFFFFF',
                    border: '1.5px solid #000000',
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 900, color: '#000000' }}>{v.toLocaleString()}</div>
                    <div style={{ fontSize: 8, color: '#4A4A4A', marginTop: 2, textTransform: 'uppercase', fontWeight: 800 }}>{CAT_LABELS[i].substring(0, 4)}</div>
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
            <XAxis dataKey="name" tick={{ fill: '#000000', fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: 700 }} axisLine={{ stroke: '#000000', strokeWidth: 2 }} tickLine={false} />
            <YAxis tick={{ fill: '#000000', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: 700 }} axisLine={{ stroke: '#000000', strokeWidth: 2 }} tickLine={false} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
            {CAT_LABELS.map((cat, i) => (
              <Bar 
                key={cat} 
                dataKey={cat} 
                stackId="a" 
                fill={CYBER_COLORS[i % CYBER_COLORS.length]} 
                stroke="#000000"
                strokeWidth={1.5}
                maxBarSize={44} 
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
