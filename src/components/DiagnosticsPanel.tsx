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
    { label: 'Missing LinkedIn Links', count: missingProfile, accent: 'var(--color-accent-rose)', desc: 'Leads without a profile URL.', action: 'Requires enrichment' },
    { label: 'Unassigned Contacts', count: noAssignee, accent: 'var(--color-accent-amber)', desc: 'Leads not allocated to any owner.', action: 'Needs assignment' },
    { label: 'Not Interested Leads', count: notInterested, accent: 'var(--text-dimmed)', desc: 'Outreach targets marked as Not Interested.', action: 'Archived pool' },
    { label: 'Assigned Pending Outreach', count: pendingOutreach, accent: 'var(--color-accent-blue)', desc: 'Assigned leads waiting for action.', action: 'Ready for action' },
  ];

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
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>System Health</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.01em' }}>Pipeline Diagnostics</div>
        </div>
        <div style={{
          fontSize: 11,
          color: healthPct > 80 ? 'var(--color-accent-mint)' : 'var(--color-accent-amber)',
          background: healthPct > 80 ? 'rgba(5, 150, 105, 0.1)' : 'rgba(217, 119, 6, 0.1)',
          border: '1px solid currentColor',
          padding: '4px 10px',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
        }}>
          Health: {healthPct}%
        </div>
      </div>

      <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Health Radial Gauge */}
        <div style={{ width: 132, height: 132, flexShrink: 0, position: 'relative' }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg-tertiary)" strokeWidth="8" />
            <circle cx="50" cy="50" r="38" fill="none" stroke={healthPct > 80 ? 'var(--color-accent-mint)' : 'var(--color-accent-amber)'} strokeWidth="8"
              strokeDasharray={`${healthPct * 2.39} 239`} strokeLinecap="round" />
          </svg>
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center', 
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em' }}>
              {totalIssues.toLocaleString()}
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-dimmed)', marginTop: 2, letterSpacing: '0.05em', fontWeight: 600 }}>BLOCKED</div>
          </div>
        </div>

        {/* Diagnostic Issues List */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 260 }}>
          {ISSUES_LIST.map((item, i) => {
            const pct = Math.round((item.count / totalLeads) * 100);
            return (
              <div key={item.label} style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-tertiary)',
                border: 'var(--border-main)',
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
                  }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-main)' }}>{item.label}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1, fontWeight: 400 }}>{item.desc}</div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-main)', fontFamily: "'Inter', sans-serif" }}>
                    {item.count.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--text-dimmed)', fontWeight: 600, textTransform: 'uppercase', marginTop: 1 }}>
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
