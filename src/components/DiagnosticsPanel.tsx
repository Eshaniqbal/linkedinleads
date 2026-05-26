'use client';

interface Props {
  missingProfile: number;
  notInterested: number;
  noAssignee: number;
  pendingOutreach: number;
  totalLeads: number;
}

export default function DiagnosticsPanel({ missingProfile, notInterested, noAssignee, pendingOutreach, totalLeads }: Props) {
  const totalIssues = missingProfile + notInterested + noAssignee + pendingOutreach;
  const healthPct = Math.round(((totalLeads * 4 - totalIssues) / (totalLeads * 4)) * 100);

  const ISSUES_LIST = [
    { label: 'Missing LinkedIn Links', count: missingProfile, accent: '#FF5B84', desc: 'Leads without a profile URL or set to NONE.', action: 'Requires enrichment' },
    { label: 'Unassigned Contacts', count: noAssignee, accent: '#FFB800', desc: 'Leads currently in pool not allocated to any owner.', action: 'Needs assignment' },
    { label: 'Not Interested Leads', count: notInterested, accent: '#6F8094', desc: 'Outreach targets marked as Not Interested.', action: 'Archived pool' },
    { label: 'Assigned Pending Outreach', count: pendingOutreach, accent: '#00F0FF', desc: 'Assigned leads waiting for an action to be set.', action: 'Ready for action' },
  ];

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
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>System Health</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Pipeline Diagnostics & Issues</div>
        </div>
        <div style={{
          fontSize: 11,
          color: healthPct > 80 ? '#00E5A3' : '#FFB800',
          background: healthPct > 80 ? 'rgba(0, 229, 163, 0.08)' : 'rgba(255, 184, 0, 0.08)',
          border: healthPct > 80 ? '1px solid rgba(0, 229, 163, 0.15)' : '1px solid rgba(255, 184, 0, 0.15)',
          padding: '4px 10px',
          borderRadius: 8,
          fontWeight: 700,
        }}>
          Health: {healthPct}%
        </div>
      </div>

      <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Health Radial Gauge */}
        <div style={{ width: 132, height: 132, flexShrink: 0, position: 'relative' }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="9" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="url(#healthGrad)" strokeWidth="9"
              strokeDasharray={`${healthPct * 2.39} 239`} strokeLinecap="round" />
            <defs>
              <linearGradient id="healthGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={healthPct > 80 ? '#00E5A3' : '#FFB800'} />
                <stop offset="100%" stopColor="#FF5B84" />
              </linearGradient>
            </defs>
          </svg>
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center', 
          }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif" }}>
              {totalIssues.toLocaleString()}
            </div>
            <div style={{ fontSize: 8, color: '#6F8094', marginTop: 2, letterSpacing: '0.05em', fontWeight: 800 }}>BLOCKED</div>
          </div>
        </div>

        {/* Diagnostic Issues List */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 260 }}>
          {ISSUES_LIST.map((item, i) => {
            const pct = Math.round((item.count / totalLeads) * 100);
            return (
              <div key={item.label} style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid rgba(255,255,255,0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    background: item.accent, 
                    boxShadow: `0 0 6px ${item.accent}` 
                  }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#ffffff' }}>{item.label}</div>
                    <div style={{ fontSize: 9, color: '#6F8094', marginTop: 1 }}>{item.desc}</div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: item.accent, fontFamily: "'Space Grotesk', sans-serif" }}>
                    {item.count.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 8, color: '#A0AEC0', fontWeight: 700, textTransform: 'uppercase', marginTop: 1 }}>
                    {pct}% pool
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
