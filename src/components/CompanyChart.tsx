'use client';
import type { CompanyData } from '@/lib/parseLeads';

interface Props { 
  data: CompanyData[]; 
  showAll?: boolean; 
}

const CYBER_COLORS = ['#00A3FF', '#B55FE6', '#00E5A3', '#FFB800', '#FF5B84', '#00F0FF'];

export default function CompanyChart({ data, showAll }: Props) {
  const display = showAll ? data : data.slice(0, 15);
  const max = display[0]?.count || 1;

  return (
    <div 
      className="glass-panel"
      style={{ 
        padding: '24px 28px',
        border: '1px solid rgba(255, 255, 255, 0.03)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Orgs</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.01em' }}>Top Companies Volume</div>
        </div>
        <div style={{ 
          fontSize: 11, 
          color: '#00A3FF', 
          background: 'rgba(0, 163, 255, 0.08)',
          border: '1px solid rgba(0, 163, 255, 0.15)',
          padding: '4px 10px',
          borderRadius: 8,
          fontWeight: 700,
        }}>
          Top {display.length} Orgs
        </div>
      </div>

      {/* Progress Bars List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {display.map((co, i) => {
          const pct = (co.count / max) * 100;
          const color = CYBER_COLORS[i % CYBER_COLORS.length];
          return (
            <div key={co.company} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 12,
              background: 'rgba(255, 255, 255, 0.005)',
              border: '1px solid rgba(255, 255, 255, 0.01)',
              padding: '6px 12px',
              borderRadius: 10,
            }}>
              <div style={{ 
                width: 22, 
                height: 22, 
                borderRadius: 6, 
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.04)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: 10, 
                color: i < 3 ? '#ffffff' : '#6F8094', 
                fontWeight: 800,
                fontFamily: "'Space Grotesk', sans-serif",
                flexShrink: 0 
              }}>
                {i + 1}
              </div>

              <div style={{ 
                fontSize: 12, 
                color: i < 3 ? '#ffffff' : '#E2E8F0', 
                minWidth: 120, 
                maxWidth: 160, 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'nowrap', 
                flexShrink: 0,
                fontWeight: i < 3 ? 700 : 500,
              }}>
                {co.company}
              </div>

              {/* Progress Track */}
              <div style={{ 
                flex: 1, 
                height: 6, 
                background: 'rgba(255,255,255,0.02)', 
                borderRadius: 99, 
                overflow: 'hidden',
              }}>
                <div style={{ 
                  height: '100%', 
                  width: `${pct}%`, 
                  background: color, 
                  borderRadius: 99, 
                  transition: 'width 0.8s ease',
                  boxShadow: `0 0 6px ${color}40`,
                }} />
              </div>

              <div style={{ 
                fontSize: 12, 
                fontWeight: 800, 
                color: i < 3 ? '#ffffff' : '#6F8094', 
                minWidth: 28, 
                textAlign: 'right', 
                fontFamily: "'Space Grotesk', sans-serif", 
                flexShrink: 0 
              }}>
                {co.count}
              </div>
            </div>
          );
        })}
      </div>

      {/* Top 3 High Contrast Highlights cards */}
      {!showAll && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 24 }}>
          {data.slice(0, 3).map((co, i) => {
            const color = CYBER_COLORS[i];
            return (
              <div key={co.company} style={{ 
                padding: '16px 12px', 
                borderRadius: 14, 
                background: 'rgba(255,255,255,0.008)',
                border: `1px solid ${color}20`,
                boxShadow: `inset 0 0 8px ${color}08`,
                textAlign: 'center' 
              }}>
                <div style={{ 
                  fontSize: 8, 
                  color: '#6F8094', 
                  letterSpacing: '0.12em', 
                  textTransform: 'uppercase', 
                  marginBottom: 6,
                  fontWeight: 800,
                }}>
                  Rank #{i + 1}
                </div>
                <div style={{ 
                  fontSize: 24, 
                  fontWeight: 800, 
                  color: color, 
                  fontFamily: "'Outfit', sans-serif", 
                  letterSpacing: '-0.03em',
                  textShadow: `0 0 8px ${color}20`,
                }}>
                  {co.count}
                </div>
                <div style={{ 
                  fontSize: 12, 
                  color: '#ffffff', 
                  marginTop: 4, 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis', 
                  whiteSpace: 'nowrap',
                  fontWeight: 600,
                }}>
                  {co.company}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
