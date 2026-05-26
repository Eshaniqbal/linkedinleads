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
      style={{
        background: 'rgba(11, 22, 40, 0.6)', 
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        padding: '20px', 
        position: 'relative', 
        overflow: 'hidden', 
        cursor: 'default',
        transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
        animation: `fadeUp 0.5s ease ${index * 0.06}s both`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = accent;
        e.currentTarget.style.boxShadow = `0 8px 30px rgba(0, 0, 0, 0.4), 0 0 15px ${accent}25`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.25)';
      }}
    >
      {/* Accent Neon Top Border Indicator */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: accent,
        boxShadow: `0 2px 10px ${accent}`,
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ 
          fontSize: 10, 
          fontWeight: 800, 
          color: '#6F8094', 
          textTransform: 'uppercase', 
          letterSpacing: '0.12em' 
        }}>
          {title}
        </div>
        <div style={{ 
          width: 32, 
          height: 32, 
          borderRadius: 8, 
          background: `${accent}12`,
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: 16,
          border: `1px solid ${accent}30`
        }}>
          {icon}
        </div>
      </div>

      <div style={{ 
        fontSize: 28, 
        fontWeight: 800, 
        color: '#ffffff', 
        lineHeight: 1.1, 
        marginBottom: 6, 
        fontFamily: "'Space Grotesk', sans-serif", 
        letterSpacing: '-0.02em' 
      }}>
        {value}
      </div>
      
      <div style={{ 
        fontSize: 11, 
        color: '#A0AEC0',
        fontWeight: 500,
      }}>
        {subtitle}
      </div>
    </div>
  );
}
