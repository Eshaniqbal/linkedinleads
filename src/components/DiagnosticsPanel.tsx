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
    { label: 'Missing LinkedIn Links', count: missingProfile, accent: '#FF3366', desc: 'Leads without a profile URL or set to NONE.', action: 'Requires enrichment' },
    { label: 'Unassigned Contacts', count: noAssignee, accent: '#FFD200', desc: 'Leads currently in pool not allocated to any owner.', action: 'Needs assignment' },
    { label: 'Not Interested Leads', count: notInterested, accent: '#7E7E7E', desc: 'Outreach targets marked as Not Interested.', action: 'Archived pool' },
    { label: 'Assigned Pending Outreach', count: pendingOutreach, accent: '#3366FF', desc: 'Assigned leads waiting for an action to be set.', action: 'Ready for action' },
  ];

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
          <div style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>System Health</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Pipeline Diagnostics & Issues</div>
        </div>
        <div style={{
          fontSize: 11,
          color: '#000000',
          background: healthPct > 80 ? '#00CC66' : '#FFD200',
          border: '2px solid #000000',
          padding: '4px 10px',
          borderRadius: 0,
          fontWeight: 800,
          boxShadow: '2px 2px 0px #000000'
        }}>
          Health: {healthPct}%
        </div>
      </div>

      <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Health Radial Gauge */}
        <div style={{ width: 132, height: 132, flexShrink: 0, position: 'relative' }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#F3F3EF" strokeWidth="9" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="#000000" strokeWidth="9"
              strokeDasharray={`${healthPct * 2.39} 239`} strokeLinecap="square" />
            <circle cx="50" cy="50" r="38" fill="none" stroke={healthPct > 80 ? '#00CC66' : '#FFD200'} strokeWidth="6"
              strokeDasharray={`${healthPct * 2.39} 239`} strokeLinecap="square" />
          </svg>
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center', 
          }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#000000', fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.02em' }}>
              {totalIssues.toLocaleString()}
            </div>
            <div style={{ fontSize: 8, color: '#000000', marginTop: 2, letterSpacing: '0.12em', fontWeight: 900 }}>BLOCKED</div>
          </div>
        </div>

        {/* Diagnostic Issues List */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 260 }}>
          {ISSUES_LIST.map((item, i) => {
            const pct = Math.round((item.count / totalLeads) * 100);
            return (
              <div key={item.label} style={{
                padding: '10px 14px',
                borderRadius: 0,
                background: '#FCFCF9',
                border: '2px solid #000000',
                boxShadow: '2px 2px 0px #000000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ 
                    width: 10, 
                    height: 10, 
                    border: '1.5px solid #000000',
                    background: item.accent, 
                  }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#000000' }}>{item.label}</div>
                    <div style={{ fontSize: 9, color: '#4A4A4A', marginTop: 1, fontWeight: 700 }}>{item.desc}</div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: '#000000', fontFamily: "'Space Grotesk', sans-serif" }}>
                    {item.count.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 8, color: '#4A4A4A', fontWeight: 800, textTransform: 'uppercase', marginTop: 1 }}>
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
