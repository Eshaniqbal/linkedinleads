'use client';
interface Props { 
  title: string; 
  value: string; 
  icon: string; 
  subtitle: string; 
  index?: number; 
  accent?: string;
}

export default function StatCard({ title, value, icon, subtitle, index = 0, accent = '#ffffff' }: Props) {
  return (
    <div
      className="animate-slide-up"
      style={{
        padding: '24px 28px', 
        cursor: 'default',
        animationDelay: `${index * 0.05}s`,
        background: 'var(--bg-secondary)',
        border: 'var(--border-main)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-sm)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        e.currentTarget.style.borderColor = '#262626';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ 
            fontSize: 11, 
            fontWeight: 700, 
            color: 'var(--text-muted)', 
            textTransform: 'uppercase', 
            letterSpacing: '0.08em',
            fontFamily: "'Inter', sans-serif",
            marginBottom: 8
          }}>
            {title}
          </div>
          <div style={{ 
            fontSize: 32, 
            fontWeight: 800, 
            color: '#ffffff', 
            lineHeight: 1, 
            fontFamily: "'Inter', sans-serif", 
            letterSpacing: '-0.03em' 
          }}>
            {value}
          </div>
        </div>
        <div style={{ 
          width: 48, 
          height: 48, 
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: 22,
          border: 'var(--border-main)'
        }}>
          {icon}
        </div>
      </div>
      
      <div style={{ 
        fontSize: 13, 
        color: 'var(--text-muted)',
        fontWeight: 500,
        fontFamily: "'Inter', sans-serif"
      }}>
        {subtitle}
      </div>
    </div>
  );
}
