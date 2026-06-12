'use client';
interface Props { 
  title: string; 
  value: string; 
  icon: string; 
  subtitle: string; 
  index?: number; 
  accent?: string;
}

export default function StatCard({ title, value, icon, subtitle, index = 0, accent = '#000000' }: Props) {
  return (
    <div
      className="animate-slide-up"
      style={{
        padding: '20px 24px', 
        cursor: 'default',
        animationDelay: `${index * 0.05}s`,
        background: 'var(--bg-secondary)',
        border: 'var(--border-main)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        transition: 'all 0.2s ease',
        position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ 
            fontSize: 11, 
            fontWeight: 600, 
            color: 'var(--text-muted)', 
            textTransform: 'uppercase', 
            letterSpacing: '0.05em',
            fontFamily: "'Inter', sans-serif",
            marginBottom: 4
          }}>
            {title}
          </div>
          <div style={{ 
            fontSize: 28, 
            fontWeight: 700, 
            color: 'var(--text-main)', 
            lineHeight: 1, 
            fontFamily: "'Inter', sans-serif", 
            letterSpacing: '-0.02em' 
          }}>
            {value}
          </div>
        </div>
        <div style={{ 
          width: 40, 
          height: 40, 
          background: `${accent}10`,
          borderRadius: 'var(--radius-md)',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: 20,
          color: accent
        }}>
          {icon}
        </div>
      </div>
      
      <div style={{ 
        fontSize: 12, 
        color: 'var(--text-dimmed)',
        fontWeight: 500,
        fontFamily: "'Inter', sans-serif"
      }}>
        {subtitle}
      </div>
    </div>
  );
}
