'use client';
interface Props { 
  title: string; 
  value: string; 
  icon: string; 
  subtitle: string; 
  index?: number; 
  accent?: string;
}

export default function StatCard({ title, value, icon, subtitle, index = 0, accent = '#00A3FF' }: Props) {
  return (
    <div
      className="glass-panel animate-slide-up"
      style={{
        padding: '22px 24px', 
        cursor: 'default',
        animationDelay: `${index * 0.05}s`,
        borderRadius: '20px',
        border: '1px solid rgba(255, 255, 255, 0.03)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = `${accent}80`;
        e.currentTarget.style.boxShadow = `0 16px 40px rgba(0, 0, 0, 0.5), 0 0 20px ${accent}15`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.03)';
        e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.35)';
      }}
    >
      {/* Accent Neon Top Border Indicator */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: `linear-gradient(90deg, ${accent} 0%, ${accent}80 100%)`,
        boxShadow: `0 2px 12px ${accent}80`,
      }} />

      {/* Decorative gradient glow orb in background */}
      <div style={{
        position: 'absolute',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: accent,
        filter: 'blur(30px)',
        opacity: 0.05,
        top: '-10px',
        right: '-10px',
        pointerEvents: 'none'
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ 
          fontSize: 10, 
          fontWeight: 800, 
          color: '#6F8094', 
          textTransform: 'uppercase', 
          letterSpacing: '0.15em',
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          {title}
        </div>
        <div style={{ 
          width: 36, 
          height: 36, 
          borderRadius: 10, 
          background: `linear-gradient(135deg, ${accent}18, ${accent}08)`,
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: 18,
          border: `1px solid ${accent}25`
        }}>
          {icon}
        </div>
      </div>

      <div style={{ 
        fontSize: 30, 
        fontWeight: 800, 
        color: '#ffffff', 
        lineHeight: 1, 
        marginBottom: 8, 
        fontFamily: "'Outfit', sans-serif", 
        letterSpacing: '-0.03em' 
      }}>
        {value}
      </div>
      
      <div style={{ 
        fontSize: 11, 
        color: '#6F8094',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        fontFamily: "'Plus Jakarta Sans', sans-serif"
      }}>
        {subtitle}
      </div>
    </div>
  );
}
