'use client';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '' },
  { id: 'leads', label: 'All Leads', icon: '' },
  { id: 'processed', label: 'Processed', icon: '' },
  { id: 'analytics', label: 'Analytics', icon: '' },
  { id: 'marketing', label: 'Marketing', icon: '' },
];

interface Props { 
  activeTab: string; 
  setActiveTab: (t: string) => void; 
  totalLeads: number; 
}

export default function Navbar({ activeTab, setActiveTab, totalLeads }: Props) {
  return (
    <nav style={{
      position: 'fixed', 
      top: 16, 
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 100,
      width: 'calc(100% - 48px)',
      maxWidth: 1536,
      background: 'rgba(255, 255, 255, 0.8)', 
      backdropFilter: 'blur(8px)',
      border: 'var(--border-main)',
      borderRadius: 'var(--radius-xl)',
      height: 64, 
      display: 'flex', 
      alignItems: 'center', 
      padding: '0 24px',
      boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{ 
        width: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between' 
      }}>

        {/* Brand logo details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ 
            width: 36, 
            height: 36, 
            background: 'var(--color-primary)', 
            borderRadius: 'var(--radius-md)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
          }}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="#ffffff">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <div>
            <div style={{ 
              fontWeight: 700, 
              fontSize: 16, 
              color: 'var(--text-main)', 
              fontFamily: "'Inter', sans-serif", 
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}>
              LeadsDash
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                color: 'var(--color-accent-amber)',
                background: 'rgba(217, 119, 6, 0.1)',
                padding: '1px 6px',
                borderRadius: 'var(--radius-sm)',
              }}>v3.0</span>
            </div>
            <div style={{ 
              fontSize: 10, 
              color: 'var(--text-muted)', 
              letterSpacing: '0.05em', 
              textTransform: 'uppercase', 
              fontWeight: 500,
            }}>
              Tactile prospecting
            </div>
          </div>
        </div>

        {/* Tab Buttons */}
        <div style={{ 
          display: 'flex', 
          gap: 4, 
          padding: 4, 
          background: 'var(--bg-tertiary)', 
          borderRadius: 'var(--radius-lg)', 
        }}>
          {TABS.map(tab => {
            const active = activeTab === tab.id;
            return (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '6px 16px', 
                  borderRadius: 'var(--radius-md)', 
                  border: 'none', 
                  cursor: 'pointer',
                  background: active ? 'var(--bg-secondary)' : 'transparent',
                  color: active ? 'var(--text-main)' : 'var(--text-muted)',
                  fontSize: 13, 
                  fontWeight: active ? 600 : 500,
                  fontFamily: "'Inter', sans-serif", 
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: active ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Info Section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ 
            fontSize: 12, 
            color: 'var(--text-main)', 
            fontWeight: 600,
            background: 'var(--bg-secondary)',
            border: 'var(--border-main)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            fontFamily: "'Inter', sans-serif",
          }}>
            Contacts: <span style={{ color: 'var(--color-accent-blue)', fontWeight: 700 }}>{totalLeads.toLocaleString()}</span>
          </div>
          <div style={{ 
            width: 32, 
            height: 32, 
            borderRadius: '50%',
            background: 'var(--color-accent-amber)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: 13, 
            fontWeight: 700, 
            color: '#FFFFFF',
          }}>
            E
          </div>
        </div>
      </div>
    </nav>
  );
}
