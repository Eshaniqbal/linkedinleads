'use client';
import type { AssigneeStats } from '@/lib/parseLeads';

interface Props {
  connectCTA: number; 
  followCTA: number; 
  otherCTA: number;
  validProfiles: number; 
  totalLeads: number; 
  assigneeStats: AssigneeStats[];
}

const TEMPLATES = [
  { label: 'Connect CTA', key: 'connect' as const, icon: '🤝', desc: 'Direct Connect options — cold outreach to 3rd+ contacts', accent: '#3366FF' },
  { label: 'Follow CTA', key: 'follow' as const, icon: '★', desc: 'Thought Leaders & Large accounts — follow to engage', accent: '#9933FF' },
  { label: 'Other / Viewed', key: 'other' as const, icon: '👁️', desc: 'No explicit connect/follow buttons — viewed profiles', accent: '#00CC66' },
];

export default function LinkedInPanel({ connectCTA, followCTA, otherCTA, validProfiles, totalLeads, assigneeStats }: Props) {
  const coveragePct = Math.round((validProfiles / totalLeads) * 100);
  const counts = { connect: connectCTA, follow: followCTA, other: otherCTA };
  const pcts = { 
    connect: Math.round((connectCTA / totalLeads) * 100), 
    follow: Math.round((followCTA / totalLeads) * 100), 
    other: Math.round((otherCTA / totalLeads) * 100) 
  };
  const totalAll = assigneeStats.reduce((s, a) => s + a.total, 0);
  const userAccents = ['#3366FF', '#9933FF', '#00CC66'];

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>Outreach Signals</div>
          <div style={{ 
            fontSize: 18, 
            fontWeight: 900, 
            color: '#000000', 
            fontFamily: "'Space Grotesk', sans-serif", 
            letterSpacing: '-0.01em', 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8 
          }}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="#000000">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
            </svg>
            LinkedIn Outreach Insights
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ 
            fontSize: 12, 
            color: '#000000', 
            background: '#3366FF', 
            border: '2px solid #000000',
            padding: '6px 14px', 
            borderRadius: 0,
            fontWeight: 800,
            boxShadow: '2px 2px 0px #000000',
          }}>
            {coveragePct}% Profiles Available
          </span>
          <span style={{ 
            fontSize: 12, 
            color: '#000000', 
            background: '#9933FF', 
            border: '2px solid #000000',
            padding: '6px 14px', 
            borderRadius: 0, 
            fontWeight: 800,
            boxShadow: '2px 2px 0px #000000',
          }}>
            {validProfiles.toLocaleString()} Valid URLs
          </span>
        </div>
      </div>

      {/* Template cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        {TEMPLATES.map((t, i) => {
          const count = counts[t.key];
          const pct = pcts[t.key];
          
          return (
            <div key={t.key} style={{
              padding: '20px', 
              borderRadius: 0,
              background: '#FCFCF9',
              border: '2px solid #000000',
              boxShadow: '3px 3px 0px #000000',
              transition: 'transform 0.15s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translate(-2px, -2px)';
              e.currentTarget.style.boxShadow = '5px 5px 0px #000000';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translate(0, 0)';
              e.currentTarget.style.boxShadow = '3px 3px 0px #000000';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 20 }}>{t.icon}</span>
                <span style={{ 
                  fontSize: 11, 
                  color: '#ffffff', 
                  background: t.accent, 
                  border: '1.5px solid #000000',
                  padding: '2px 8px', 
                  borderRadius: 0,
                  fontWeight: 800,
                  boxShadow: '1.5px 1.5px 0px #000000'
                }}>{pct}%</span>
              </div>

              <div style={{ 
                fontSize: 28, 
                fontWeight: 900, 
                color: '#000000', 
                fontFamily: "'Space Grotesk', sans-serif", 
                letterSpacing: '-0.03em', 
                lineHeight: 1, 
                marginBottom: 6 
              }}>
                {count.toLocaleString()}
              </div>

              <div style={{ fontSize: 13, fontWeight: 800, color: '#000000', marginBottom: 10 }}>
                {t.label}
              </div>

              {/* Progress track */}
              <div style={{ height: 6, background: '#FFFFFF', border: '1.5px solid #000000', borderRadius: 0, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: t.accent }} />
              </div>

              <p style={{ fontSize: 11, color: '#4A4A4A', lineHeight: 1.5, fontWeight: 700 }}>{t.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Coverage gauge card */}
        <div style={{ 
          padding: 20, 
          borderRadius: 0, 
          background: '#FCFCF9', 
          border: '2px solid #000000',
          boxShadow: '3px 3px 0px #000000'
        }}>
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>Readiness Depth</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* Dynamic visual dial */}
            <div style={{ 
              width: 72, 
              height: 72, 
              position: 'relative', 
              flexShrink: 0 
            }}>
              <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="38" fill="none" stroke="#000000" strokeWidth="8" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#FFFFFF" strokeWidth="5" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#3366FF" strokeWidth="5"
                  strokeDasharray={`${coveragePct * 2.39} 239`} strokeLinecap="square" />
              </svg>
              <div style={{ 
                position: 'absolute', 
                inset: 0, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: 13, 
                fontWeight: 900, 
                color: '#000000', 
                fontFamily: "'Space Grotesk', sans-serif" 
              }}>
                {coveragePct}%
              </div>
            </div>
            <div>
              <div style={{ 
                fontSize: 18, 
                fontWeight: 900, 
                color: '#000000', 
                fontFamily: "'Space Grotesk', sans-serif", 
                letterSpacing: '-0.02em', 
                lineHeight: 1, 
                marginBottom: 6 
              }}>
                {validProfiles.toLocaleString()} Valid Links
              </div>
              <div style={{ fontSize: 11, color: '#4A4A4A', lineHeight: 1.5, fontWeight: 700 }}>
                Total qualified profiles out of {totalLeads.toLocaleString()} leads inside the database.
              </div>
            </div>
          </div>
        </div>

        {/* Work allocation splits */}
        <div style={{ 
          padding: 20, 
          borderRadius: 0, 
          background: '#FCFCF9', 
          border: '2px solid #000000',
          boxShadow: '3px 3px 0px #000000'
        }}>
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>Ownership allocation</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {assigneeStats.map((a, i) => {
              const pct = Math.round((a.total / totalAll) * 100);
              const accent = userAccents[i % userAccents.length];
              return (
                <div key={a.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: '#000000', fontWeight: 800 }}>{a.name}</span>
                    <span style={{ color: '#000000', fontWeight: 900, fontFamily: "'Space Grotesk', sans-serif" }}>
                      {a.total.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  {/* Progress track */}
                  <div style={{ height: 6, background: '#FFFFFF', border: '1.5px solid #000000', borderRadius: 0, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: accent }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
