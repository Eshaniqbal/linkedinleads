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
  { label: 'Connect CTA', key: 'connect' as const, icon: '🤝', desc: 'Direct Connect options — cold outreach to 3rd+ contacts', accent: '#00A3FF' },
  { label: 'Follow CTA', key: 'follow' as const, icon: '★', desc: 'Thought Leaders & Large accounts — follow to engage', accent: '#B55FE6' },
  { label: 'Other / Viewed', key: 'other' as const, icon: '👁️', desc: 'No explicit connect/follow buttons — viewed profiles', accent: '#00E5A3' },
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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Outreach Signals</div>
          <div style={{ 
            fontSize: 18, 
            fontWeight: 800, 
            color: '#ffffff', 
            fontFamily: "'Space Grotesk', sans-serif", 
            letterSpacing: '-0.01em', 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8 
          }}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="#00A3FF">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
            </svg>
            LinkedIn Outreach Insights
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ 
            fontSize: 12, 
            color: '#00A3FF', 
            background: 'rgba(0, 163, 255, 0.08)', 
            border: '1px solid rgba(0, 163, 255, 0.15)',
            padding: '6px 14px', 
            borderRadius: 8,
            fontWeight: 700,
          }}>
            {coveragePct}% Profiles Available
          </span>
          <span style={{ 
            fontSize: 12, 
            color: '#B55FE6', 
            background: 'rgba(181, 95, 230, 0.08)', 
            border: '1px solid rgba(181, 95, 230, 0.15)',
            padding: '6px 14px', 
            borderRadius: 8, 
            fontWeight: 700 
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
              borderRadius: 16,
              background: 'rgba(255,255,255,0.01)',
              border: '1px solid rgba(255,255,255,0.03)',
              transition: 'transform 0.2s ease, border-color 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = t.accent;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.03)';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 20 }}>{t.icon}</span>
                <span style={{ 
                  fontSize: 11, 
                  color: t.accent, 
                  background: `${t.accent}12`, 
                  padding: '2px 8px', 
                  borderRadius: 6,
                  fontWeight: 700 
                }}>{pct}%</span>
              </div>

              <div style={{ 
                fontSize: 28, 
                fontWeight: 800, 
                color: '#ffffff', 
                fontFamily: "'Space Grotesk', sans-serif", 
                letterSpacing: '-0.03em', 
                lineHeight: 1, 
                marginBottom: 6 
              }}>
                {count.toLocaleString()}
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, color: '#E2E8F0', marginBottom: 10 }}>
                {t.label}
              </div>

              {/* Progress track */}
              <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${pct}%`, background: t.accent, borderRadius: 99, boxShadow: `0 0 6px ${t.accent}` }} />
              </div>

              <p style={{ fontSize: 11, color: '#6F8094', lineHeight: 1.5, fontWeight: 500 }}>{t.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Coverage gauge card */}
        <div style={{ 
          padding: 20, 
          borderRadius: 16, 
          background: 'rgba(255,255,255,0.01)', 
          border: '1px solid rgba(255,255,255,0.03)' 
        }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>Readiness Depth</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* Dynamic visual dial */}
            <div style={{ 
              width: 72, 
              height: 72, 
              position: 'relative', 
              flexShrink: 0 
            }}>
              <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="8" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="url(#dialGrad)" strokeWidth="8"
                  strokeDasharray={`${coveragePct * 2.39} 239`} strokeLinecap="round" />
                <defs>
                  <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00A3FF" />
                    <stop offset="100%" stopColor="#B55FE6" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ 
                position: 'absolute', 
                inset: 0, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: 13, 
                fontWeight: 800, 
                color: '#ffffff', 
                fontFamily: "'Space Grotesk', sans-serif" 
              }}>
                {coveragePct}%
              </div>
            </div>
            <div>
              <div style={{ 
                fontSize: 18, 
                fontWeight: 800, 
                color: '#ffffff', 
                fontFamily: "'Space Grotesk', sans-serif", 
                letterSpacing: '-0.02em', 
                lineHeight: 1, 
                marginBottom: 6 
              }}>
                {validProfiles.toLocaleString()} Valid Links
              </div>
              <div style={{ fontSize: 11, color: '#6F8094', lineHeight: 1.5, fontWeight: 500 }}>
                Total qualified profiles out of {totalLeads.toLocaleString()} leads inside the database.
              </div>
            </div>
          </div>
        </div>

        {/* Work allocation splits */}
        <div style={{ 
          padding: 20, 
          borderRadius: 16, 
          background: 'rgba(255,255,255,0.01)', 
          border: '1px solid rgba(255,255,255,0.03)' 
        }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>Ownership allocation</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {assigneeStats.map((a, i) => {
              const pct = Math.round((a.total / totalAll) * 100);
              const accent = userAccents[i % userAccents.length];
              return (
                <div key={a.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: '#E2E8F0', fontWeight: 600 }}>{a.name}</span>
                    <span style={{ color: accent, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" }}>
                      {a.total.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  {/* Progress track */}
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.02)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: accent, borderRadius: 99, boxShadow: `0 0 6px ${accent}80` }} />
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
