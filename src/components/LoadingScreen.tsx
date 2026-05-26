'use client';
import { useState, useEffect } from 'react';

const TIPS = [
  'Decrypting CSV parameters…',
  'Initializing data processors…',
  'Synthesizing roles & categories…',
  'Mapping geographic structures…',
  'Polishing dashboard aesthetics…'
];

export default function LoadingScreen() {
  const [tip, setTip] = useState(0);
  const [prog, setProg] = useState(10);
  
  useEffect(() => {
    const t1 = setInterval(() => setTip(x => (x + 1) % TIPS.length), 950);
    const t2 = setInterval(() => setProg(p => Math.min(98, p + Math.random() * 12)), 200);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#04080F', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background Neon Glows */}
      <div style={{
        position: 'absolute',
        top: '30%',
        left: '25%',
        width: '450px',
        height: '450px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0, 163, 255, 0.08) 0%, transparent 70%)',
        filter: 'blur(40px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '25%',
        right: '20%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(181, 95, 230, 0.06) 0%, transparent 70%)',
        filter: 'blur(40px)',
        pointerEvents: 'none',
      }} />

      {/* Futuristic Spinner Container */}
      <div style={{ position: 'relative', width: 96, height: 96, marginBottom: 32 }}>
        {/* Outer Rotating Neon Gradient Ring */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px solid transparent',
          borderTopColor: '#00A3FF',
          borderRightColor: '#B55FE6',
          animation: 'rotateLoader 1.5s linear infinite',
        }} />
        {/* Inner static bubble */}
        <div style={{
          position: 'absolute',
          inset: 10,
          borderRadius: '50%',
          background: 'rgba(10, 20, 38, 0.8)',
          border: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(0, 163, 255, 0.1)',
        }}>
          <svg viewBox="0 0 24 24" width={28} height={28} fill="url(#neonGrad)">
            <defs>
              <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00A3FF" />
                <stop offset="100%" stopColor="#B55FE6" />
              </linearGradient>
            </defs>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.25z"/>
          </svg>
        </div>
      </div>

      <div style={{ 
        fontSize: 32, 
        fontWeight: 800, 
        color: '#ffffff', 
        marginBottom: 8, 
        fontFamily: "'Space Grotesk', sans-serif", 
        letterSpacing: '-0.03em',
        background: 'linear-gradient(135deg, #00A3FF 0%, #B55FE6 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        LeadsDash OS
      </div>
      
      <div style={{ 
        fontSize: 10, 
        color: '#6F8094', 
        marginBottom: 48, 
        letterSpacing: '0.2em', 
        textTransform: 'uppercase',
        fontWeight: 700,
      }}>
        Tactile Prospecting Hub
      </div>

      {/* Glassmorphic progress bar */}
      <div style={{ 
        width: 320, 
        height: 10, 
        background: 'rgba(255, 255, 255, 0.03)', 
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: 99, 
        padding: '2px 3px',
        marginBottom: 20,
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      }}>
        <div style={{ 
          height: '100%', 
          width: `${prog}%`, 
          background: 'linear-gradient(90deg, #00A3FF, #B55FE6)', 
          borderRadius: 99, 
          transition: 'width 0.2s ease',
          boxShadow: '0 0 12px rgba(0, 163, 255, 0.5)',
        }} />
      </div>

      <div style={{ 
        fontSize: 13, 
        color: '#A0AEC0', 
        marginBottom: 36, 
        height: 18, 
        fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: 500,
      }}>
        {TIPS[tip]}
      </div>

      {/* Cyberpunk bounce dots */}
      <div style={{ display: 'flex', gap: 10 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ 
            width: 8, 
            height: 8, 
            borderRadius: '50%', 
            background: i === 0 ? '#00A3FF' : i === 1 ? '#B55FE6' : '#00E5A3',
            animation: `bounceDot 1s infinite ${i * 0.15}s ease-in-out`
          }} />
        ))}
      </div>
    </div>
  );
}
