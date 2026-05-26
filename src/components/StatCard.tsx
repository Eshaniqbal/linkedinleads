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
        padding: '22px 24px', 
        cursor: 'default',
        animationDelay: `${index * 0.05}s`,
        background: '#FFFFFF',
        border: '2.5px solid #000000',
        borderRadius: 0,
        boxShadow: '4px 4px 0px #000000',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translate(-2px, -2px)';
        e.currentTarget.style.boxShadow = '6px 6px 0px #000000';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translate(0, 0)';
        e.currentTarget.style.boxShadow = '4px 4px 0px #000000';
      }}
    >
      {/* Stark top accent tag bar */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '6px',
        background: accent,
        borderBottom: '2px solid #000000'
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, marginTop: 4 }}>
        <div style={{ 
          fontSize: 10, 
          fontWeight: 900, 
          color: '#000000', 
          textTransform: 'uppercase', 
          letterSpacing: '0.12em',
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          {title}
        </div>
        <div style={{ 
          width: 32, 
          height: 32, 
          background: accent,
          border: '2px solid #000000',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: 16,
          boxShadow: '2px 2px 0px #000000'
        }}>
          {icon}
        </div>
      </div>

      <div style={{ 
        fontSize: 30, 
        fontWeight: 900, 
        color: '#000000', 
        lineHeight: 1, 
        marginBottom: 8, 
        fontFamily: "'Outfit', sans-serif", 
        letterSpacing: '-0.03em' 
      }}>
        {value}
      </div>
      
      <div style={{ 
        fontSize: 11, 
        color: '#4A4A4A',
        fontWeight: 700,
        letterSpacing: '-0.01em',
        fontFamily: "'Plus Jakarta Sans', sans-serif"
      }}>
        {subtitle}
      </div>
    </div>
  );
}
