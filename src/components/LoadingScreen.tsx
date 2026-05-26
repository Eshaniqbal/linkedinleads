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
      background: '#FCFCF9', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Stark Spinner Container */}
      <div style={{ position: 'relative', width: 96, height: 96, marginBottom: 32 }}>
        {/* Outer Stark Rotating Ring */}
        <div style={{
          position: 'absolute',
          inset: 0,
          border: '4px solid transparent',
          borderTopColor: '#000000',
          borderRightColor: '#FFD200',
          animation: 'spinSlow 1.2s linear infinite',
        }} />
        {/* Inner static bubble */}
        <div style={{
          position: 'absolute',
          inset: 10,
          background: '#FFFFFF',
          border: '2.5px solid #000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '3px 3px 0px #000000',
        }}>
          <svg viewBox="0 0 24 24" width={28} height={28} fill="#000000">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2-2 0-2.07-7.75z"/>
          </svg>
        </div>
      </div>

      <div style={{ 
        fontSize: 32, 
        fontWeight: 900, 
        color: '#000000', 
        marginBottom: 8, 
        fontFamily: "'Outfit', sans-serif", 
        letterSpacing: '-0.03em',
      }}>
        LeadsDash OS
      </div>
      
      <div style={{ 
        fontSize: 10, 
        color: '#4A4A4A', 
        marginBottom: 48, 
        letterSpacing: '0.15em', 
        textTransform: 'uppercase',
        fontWeight: 800,
      }}>
        Tactile Prospecting Hub
      </div>

      {/* Stark progress bar */}
      <div style={{ 
        width: 320, 
        height: 14, 
        background: '#FFFFFF', 
        border: '2.5px solid #000000',
        padding: '2px',
        marginBottom: 20,
        boxShadow: '3px 3px 0px #000000',
      }}>
        <div style={{ 
          height: '100%', 
          width: `${prog}%`, 
          background: '#FFD200', 
          borderRight: '2px solid #000000',
          transition: 'width 0.2s ease',
        }} />
      </div>

      <div style={{ 
        fontSize: 13, 
        color: '#000000', 
        marginBottom: 36, 
        height: 18, 
        fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: 800,
      }}>
        {TIPS[tip]}
      </div>
    </div>
  );
}
