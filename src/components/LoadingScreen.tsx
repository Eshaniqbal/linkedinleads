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
    const t1 = setInterval(() => setTip(x => (x + 1) % TIPS.length), 1200);
    const t2 = setInterval(() => setProg(p => Math.min(98, p + Math.random() * 12)), 200);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-primary)', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      fontFamily: "'Inter', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Modern Spinner Container */}
      <div style={{ position: 'relative', width: 80, height: 80, marginBottom: 32 }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          border: '4px solid var(--bg-tertiary)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          border: '4px solid transparent',
          borderTopColor: 'var(--color-accent-blue)',
          borderRadius: '50%',
          animation: 'spinSlow 1s linear infinite',
        }} />
        <div style={{
          position: 'absolute',
          inset: 12,
          background: 'var(--bg-secondary)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <svg viewBox="0 0 24 24" width={24} height={24} fill="var(--color-accent-blue)">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2-2 0-2.07-7.75z"/>
          </svg>
        </div>
      </div>

      <div style={{ 
        fontSize: 28, 
        fontWeight: 800, 
        color: 'var(--text-main)', 
        marginBottom: 8, 
        fontFamily: "'Inter', sans-serif", 
        letterSpacing: '-0.02em',
      }}>
        LeadsDash
      </div>
      
      <div style={{ 
        fontSize: 11, 
        color: 'var(--text-dimmed)', 
        marginBottom: 48, 
        letterSpacing: '0.05em', 
        textTransform: 'uppercase',
        fontWeight: 600,
      }}>
        Tactile Prospecting Hub
      </div>

      {/* Modern progress bar */}
      <div style={{ 
        width: 280, 
        height: 6, 
        background: 'var(--bg-tertiary)', 
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 24,
      }}>
        <div style={{ 
          height: '100%', 
          width: `${prog}%`, 
          background: 'var(--color-accent-blue)', 
          borderRadius: 3,
          transition: 'width 0.2s ease',
        }} />
      </div>

      <div style={{ 
        fontSize: 13, 
        color: 'var(--text-muted)', 
        marginBottom: 36, 
        height: 18, 
        fontFamily: "'Inter', sans-serif",
        fontWeight: 500,
      }}>
        {TIPS[tip]}
      </div>
    </div>
  );
}
