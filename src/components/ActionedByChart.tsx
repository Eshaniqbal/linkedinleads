'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { ActionedByStats } from '@/lib/parseLeads';

interface Props {
  data: ActionedByStats[];
}

const CYBER_COLORS = ['#B55FE6', '#00A3FF', '#00E5A3', '#FFB800', '#FF5B84', '#FF7D00'];
const ACTION_LABELS = ['Messaged', 'Connected', 'Replied', 'Meeting Booked', 'Not Interested', 'Follow Up'];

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
    total: d.total,
  }));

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Outreach Execution</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Who Performed Outreach (Actioned By)</div>
        </div>
        <div style={{
          fontSize: 11,
          color: '#B55FE6',
          background: 'rgba(181, 95, 230, 0.08)',
          border: '1px solid rgba(181, 95, 230, 0.15)',
          padding: '4px 10px',
          borderRadius: 8,
          fontWeight: 700,
        }}>
          {totalActions.toLocaleString()} Total Actions
        </div>
      </div>

      {data.length === 0 ? (
        <div style={{ 
          padding: '40px 20px', 
          textAlign: 'center', 
          color: '#6F8094', 
          fontSize: 13, 
          fontWeight: 500,
          border: '1px dashed rgba(255,255,255,0.06)',
          borderRadius: 14,
          background: 'rgba(255,255,255,0.01)'
        }}>
          No actions logged yet in the database. Open the "All Leads" tab to assign actions!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Actioned By detail list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.map((user, idx) => {
              const pct = totalActions ? Math.round((user.total / totalActions) * 100) : 0;
              const color = CYBER_COLORS[idx % CYBER_COLORS.length];
              const subActions = [user.messaged, user.connected, user.replied, user.meetingBooked, user.notInterested, user.followUp];

              return (
                <div key={user.name} style={{ 
                  padding: '16px', 
                  borderRadius: 14, 
                  background: 'rgba(255,255,255,0.01)', 
                  border: '1px solid rgba(255,255,255,0.03)' 
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ 
                        width: 28, 
                        height: 28, 
                        borderRadius: '50%', 
                        background: color, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: 12, 
                        fontWeight: 800, 
                        color: '#ffffff',
                        boxShadow: `0 0 10px ${color}30` 
                      }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>{user.name}</div>
                        <div style={{ fontSize: 10, color: '#6F8094', marginTop: 1 }}>{pct}% execution contribution</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: color, fontFamily: "'Space Grotesk', sans-serif" }}>
                      {user.total.toLocaleString()}
                    </div>
                  </div>

                  {/* Progress bar track */}
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden', marginBottom: 12 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, boxShadow: `0 0 6px ${color}` }} />
                  </div>

                  {/* Actions sub list grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                    {subActions.map((val, i) => (
                      <div key={ACTION_LABELS[i]} style={{ 
                        textAlign: 'center', 
                        padding: '6px 2px', 
                        borderRadius: 8, 
                        background: 'rgba(0,0,0,0.15)',
                        border: '1px solid rgba(255,255,255,0.02)',
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: CYBER_COLORS[i % CYBER_COLORS.length] }}>{val.toLocaleString()}</div>
                        <div style={{ fontSize: 8, color: '#6F8094', marginTop: 2, textTransform: 'uppercase', fontWeight: 700 }}>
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
                <XAxis dataKey="name" tick={{ fill: '#6F8094', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#4A5568', fontSize: 11, fontFamily: 'Plus Jakarta Sans' }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                {ACTION_LABELS.map((act, i) => (
                  <Bar 
                    key={act} 
                    dataKey={act} 
                    stackId="a" 
                    fill={CYBER_COLORS[i % CYBER_COLORS.length]} 
                    radius={i === ACTION_LABELS.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} 
                    maxBarSize={44} 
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
