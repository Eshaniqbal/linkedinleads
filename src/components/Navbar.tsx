'use client';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '' },
  { id: 'leads', label: 'All Leads', icon: '' },
  { id: 'processed', label: 'Processed', icon: '' },
  { id: 'analytics', label: 'Analytics', icon: '' },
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
      background: '#FFFFFF', 
      border: '2.5px solid #000000',
      borderRadius: 0,
      height: 68, 
      display: 'flex', 
      alignItems: 'center', 
      padding: '0 24px',
      boxShadow: '4px 4px 0px #000000',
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
            background: '#000000', 
            border: '2px solid #000000',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: '2px 2px 0px #000000',
          }}>
            <svg viewBox="0 0 24 24" width={18} height={18} fill="#ffffff">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <div>
            <div style={{ 
              fontWeight: 900, 
              fontSize: 16, 
              color: '#000000', 
              fontFamily: "'Space Grotesk', sans-serif", 
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}>
              LeadsDash
              <span style={{
                fontSize: 9,
                fontWeight: 900,
                color: '#000000',
                background: '#FFD200',
                padding: '2px 6px',
                border: '1.5px solid #000000',
                boxShadow: '1px 1px 0px #000000',
              }}>v3.0</span>
            </div>
            <div style={{ 
              fontSize: 9, 
              color: '#4A4A4A', 
              letterSpacing: '0.12em', 
              textTransform: 'uppercase', 
              fontWeight: 800,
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
          background: '#F3F3EF', 
          border: '2px solid #000000',
          borderRadius: 0, 
        }}>
          {TABS.map(tab => {
            const active = activeTab === tab.id;
            return (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 20px', 
                  borderRadius: 0, 
                  border: active ? '2px solid #000000' : '2px solid transparent', 
                  cursor: 'pointer',
                  background: active ? '#FFFFFF' : 'transparent',
                  color: '#000000',
                  fontSize: 13, 
                  fontWeight: 900,
                  fontFamily: "'Plus Jakarta Sans', sans-serif", 
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: active ? '2px 2px 0px #000000' : 'none',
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
            color: '#000000', 
            fontWeight: 800,
            background: '#FCFCF9',
            border: '2px solid #000000',
            padding: '6px 14px',
            borderRadius: 0,
            fontFamily: "'Space Grotesk', sans-serif",
            boxShadow: '2px 2px 0px #000000',
          }}>
            Contacts: <span style={{ color: '#3366FF', fontWeight: 900 }}>{totalLeads.toLocaleString()}</span>
          </div>
          <div style={{ 
            width: 36, 
            height: 36, 
            border: '2px solid #000000', 
            background: '#FFD200', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: 13, 
            fontWeight: 900, 
            color: '#000000',
            boxShadow: '2px 2px 0px #000000',
          }}>
            E
          </div>
        </div>
      </div>
    </nav>
  );
}
