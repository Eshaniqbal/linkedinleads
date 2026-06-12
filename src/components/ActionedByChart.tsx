'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { ActionedByStats } from '@/lib/parseLeads';

interface Props {
  data: ActionedByStats[];
}

const MODERN_COLORS = ['#2563EB', '#7C3AED', '#059669', '#EA580C', '#E11D48', '#D97706', '#475569'];
const ACTION_LABELS = ['Messaged', 'Connected', 'Replied', 'Meeting Booked', 'Not Interested', 'Follow Up', 'Issue'];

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

export default function ActionedByChart({ data }: Props) {
  const totalActions = data.reduce((a, b) => a + b.total, 0);

  const chartData = data.map(d => ({
    name: d.name,
    'Messaged': d.messaged,
    'Connected': d.connected,
    'Replied': d.replied,
    'Meeting Booked': d.meetingBooked,
    'Not Interested': d.notInterested,
    'Follow Up': d.followUp,
    'Issue': d.issue,
    total: d.total,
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>Outreach Execution</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.01em' }}>Operator Contributions</div>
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
          {totalActions.toLocaleString()} Total Actions
        </div>
      </div>

      {data.length === 0 ? (
        <div style={{ 
          padding: '40px 20px', 
          textAlign: 'center', 
          color: 'var(--text-muted)', 
          fontSize: 13, 
          fontWeight: 500,
          border: '1px dashed var(--border-main)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-tertiary)'
        }}>
          No actions logged yet. Start by assigning actions in the All Leads tab!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Actioned By detail list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.map((user, idx) => {
              const pct = totalActions ? Math.round((user.total / totalActions) * 100) : 0;
              const color = MODERN_COLORS[idx % MODERN_COLORS.length];
              const subActions = [user.messaged, user.connected, user.replied, user.meetingBooked, user.notInterested, user.followUp, user.issue];

              return (
                <div key={user.name} style={{ 
                  padding: '16px', 
                  borderRadius: 'var(--radius-lg)', 
                  background: 'var(--bg-tertiary)', 
                  border: 'var(--border-main)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ 
                        width: 28, 
                        height: 28, 
                        borderRadius: 'var(--radius-sm)', 
                        background: color, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: 12, 
                        fontWeight: 700, 
                        color: '#ffffff',
                      }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-main)' }}>{user.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1, fontWeight: 500 }}>{pct}% outreach contribution</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif" }}>
                      {user.total.toLocaleString()}
                    </div>
                  </div>

                  {/* Progress bar track */}
                  <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden', marginBottom: 12 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3 }} />
                  </div>

                  {/* Actions sub list grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
                    {subActions.map((val, i) => (
                      <div key={ACTION_LABELS[i]} style={{ 
                        textAlign: 'center', 
                        padding: '6px 2px', 
                        borderRadius: 'var(--radius-sm)', 
                        background: 'var(--bg-secondary)',
                        border: 'var(--border-main)',
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-main)' }}>{val.toLocaleString()}</div>
                        <div style={{ fontSize: 8, color: 'var(--text-dimmed)', marginTop: 2, textTransform: 'uppercase', fontWeight: 600 }}>
                          {ACTION_LABELS[i].substring(0, 4)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actioned By stacked bar chart */}
          <div style={{ height: 140 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 10, bottom: 0, left: -25 }}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-dimmed)', fontSize: 11, fontFamily: 'Inter', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-dimmed)', fontSize: 10, fontFamily: 'Inter', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                {ACTION_LABELS.map((act, i) => (
                  <Bar 
                    key={act} 
                    dataKey={act} 
                    stackId="a" 
                    fill={MODERN_COLORS[i % MODERN_COLORS.length]} 
                    maxBarSize={32} 
                    radius={i === ACTION_LABELS.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
