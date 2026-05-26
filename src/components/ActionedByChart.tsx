'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { ActionedByStats } from '@/lib/parseLeads';

interface Props {
  data: ActionedByStats[];
}

const CYBER_COLORS = ['#000000', '#1C1C1C', '#383838', '#555555', '#717171', '#8E8E8E', '#AAAAAA'];
const ACTION_LABELS = ['Messaged', 'Connected', 'Replied', 'Meeting Booked', 'Not Interested', 'Follow Up', 'Issue'];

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>Outreach Execution</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Who Performed Outreach (Actioned By)</div>
        </div>
        <div style={{
          fontSize: 11,
          color: '#ffffff',
          background: '#000000',
          border: '2px solid #000000',
          padding: '4px 10px',
          borderRadius: 0,
          fontWeight: 800,
          boxShadow: '2px 2px 0px #000000'
        }}>
          {totalActions.toLocaleString()} Total Actions
        </div>
      </div>

      {data.length === 0 ? (
        <div style={{ 
          padding: '40px 20px', 
          textAlign: 'center', 
          color: '#000000', 
          fontSize: 13, 
          fontWeight: 800,
          border: '2.5px dashed #000000',
          borderRadius: 0,
          background: '#FCFCF9'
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
              const subActions = [user.messaged, user.connected, user.replied, user.meetingBooked, user.notInterested, user.followUp, user.issue];

              return (
                <div key={user.name} style={{ 
                  padding: '16px', 
                  borderRadius: 0, 
                  background: '#FCFCF9', 
                  border: '2.5px solid #000000',
                  boxShadow: '3px 3px 0px #000000'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ 
                        width: 28, 
                        height: 28, 
                        border: '2px solid #000000', 
                        background: color, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: 12, 
                        fontWeight: 900, 
                        color: '#ffffff',
                        boxShadow: '2px 2px 0px #000000' 
                      }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#000000' }}>{user.name}</div>
                        <div style={{ fontSize: 10, color: '#4A4A4A', marginTop: 1, fontWeight: 700 }}>{pct}% execution contribution</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif" }}>
                      {user.total.toLocaleString()}
                    </div>
                  </div>

                  {/* Progress bar track */}
                  <div style={{ height: 6, background: '#FFFFFF', border: '1.5px solid #000000', borderRadius: 0, overflow: 'hidden', marginBottom: 12 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color }} />
                  </div>

                  {/* Actions sub list grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
                    {subActions.map((val, i) => (
                      <div key={ACTION_LABELS[i]} style={{ 
                        textAlign: 'center', 
                        padding: '6px 2px', 
                        borderRadius: 0, 
                        background: '#FFFFFF',
                        border: '1.5px solid #000000',
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 900, color: '#000000' }}>{val.toLocaleString()}</div>
                        <div style={{ fontSize: 8, color: '#4A4A4A', marginTop: 2, textTransform: 'uppercase', fontWeight: 850 }}>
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
                <XAxis dataKey="name" tick={{ fill: '#000000', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: 700 }} axisLine={{ stroke: '#000000', strokeWidth: 2 }} tickLine={false} />
                <YAxis tick={{ fill: '#000000', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: 700 }} axisLine={{ stroke: '#000000', strokeWidth: 2 }} tickLine={false} />
                <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                {ACTION_LABELS.map((act, i) => (
                  <Bar 
                    key={act} 
                    dataKey={act} 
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
      )}
    </div>
  );
}
