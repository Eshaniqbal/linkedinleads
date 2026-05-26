'use client';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'leads', label: 'All Leads', icon: '👥' },
  { id: 'analytics', label: 'Analytics', icon: '📈' },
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
      background: 'rgba(10, 16, 28, 0.75)', 
      backdropFilter: 'blur(24px) saturate(180%)',
      border: '1px solid rgba(255, 255, 255, 0.04)',
      borderRadius: 20,
      height: 68, 
      display: 'flex', 
      alignItems: 'center', 
      padding: '0 24px',
      boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255,255,255,0.05)',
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
            borderRadius: 10, 
            background: 'linear-gradient(135deg, #00A3FF 0%, #B55FE6 100%)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(0, 163, 255, 0.3)',
          }}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="#ffffff">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <div>
            <div style={{ 
              fontWeight: 800, 
              fontSize: 16, 
              color: '#ffffff', 
              fontFamily: "'Space Grotesk', sans-serif", 
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}>
              LeadsDash
              <span style={{
                fontSize: 9,
                fontWeight: 800,
                color: '#00E5A3',
                background: 'rgba(0, 229, 163, 0.1)',
                padding: '2px 6px',
                borderRadius: 6,
                border: '1px solid rgba(0, 229, 163, 0.2)'
              }}>v2.1</span>
            </div>
            <div style={{ 
              fontSize: 9, 
              color: '#6F8094', 
              letterSpacing: '0.15em', 
              textTransform: 'uppercase', 
              fontWeight: 700,
            }}>
              Tactile prospecting
            </div>
          </div>
        </div>

        {/* Tab Buttons */}
        <div style={{ 
          display: 'flex', 
          gap: 6, 
          padding: 4, 
          background: 'rgba(0, 0, 0, 0.3)', 
          border: '1px solid rgba(255, 255, 255, 0.04)',
          borderRadius: 14, 
        }}>
          {TABS.map(tab => {
            const active = activeTab === tab.id;
            return (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 20px', 
                  borderRadius: 10, 
                  border: 'none', 
                  cursor: 'pointer',
                  background: active ? 'linear-gradient(135deg, rgba(0, 163, 255, 0.15) 0%, rgba(181, 95, 230, 0.15) 100%)' : 'transparent',
                  color: active ? '#ffffff' : '#A0AEC0',
                  fontSize: 13, 
                  fontWeight: active ? 700 : 600,
                  fontFamily: "'Plus Jakarta Sans', sans-serif", 
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  borderBottom: active ? '2px solid #00A3FF' : '2px solid transparent',
                  boxShadow: active ? '0 4px 12px rgba(0, 163, 255, 0.1)' : 'none',
                }}
                onMouseEnter={e => {
                  if (!active) {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    e.currentTarget.style.color = '#A0AEC0';
                    e.currentTarget.style.background = 'transparent';
                  }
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
            color: '#A0AEC0', 
            fontWeight: 600,
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.04)',
            padding: '6px 14px',
            borderRadius: 10,
            fontFamily: "'Space Grotesk', sans-serif"
          }}>
            Contacts: <span style={{ color: '#00A3FF', fontWeight: 800 }}>{totalLeads.toLocaleString()}</span>
          </div>
          <div style={{ 
            width: 36, 
            height: 36, 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, #00A3FF, #B55FE6)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: 13, 
            fontWeight: 800, 
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(181, 95, 230, 0.3)',
          }}>
            E
          </div>
        </div>
      </div>
    </nav>
  );
}
