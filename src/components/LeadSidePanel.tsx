'use client';

import { useState, useEffect } from 'react';

interface Lead {
  _rowIndex: number;
  company: string;
  name: string;
  title: string;
  profile: string;
  action: string;
  actioned_by: string;
  assigned_to: string;
  region: string;
  role_category: string;
}

interface Props {
  lead: Lead | null;
  onClose: () => void;
  onUpdate: (rowIndex: number, field: any, value: string) => Promise<void>;
}

const TEMPLATES = [
  { label: 'Connection Request', text: (name: string) => `Hi ${name.split(' ')[0]}, I came across your profile while researching companies in the region. I'd love to connect and learn more about your work at the company.` },
  { label: 'Direct Pitch', text: (name: string, company: string) => `Hi ${name.split(' ')[0]}, hope you're having a great week! I'm reaching out because we've been helping companies like ${company} scale their outreach. Would you be open to a quick chat?` },
  { label: 'Follow Up', text: (name: string) => `Hi ${name.split(' ')[0]}, just following up on my previous message. Let me know if you'd be open to connecting!` },
];

const ACTION_OPTIONS = ['', 'Messaged', 'Connected', 'Replied', 'Meeting Booked', 'Not Interested', 'Follow Up', 'Issue'];

export default function LeadSidePanel({ lead, onClose, onUpdate }: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  if (!lead) return null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleStatusChange = async (value: string) => {
    setUpdating(true);
    await onUpdate(lead._rowIndex, 'action', value);
    setUpdating(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.3)',
          backdropFilter: 'blur(4px)',
          zIndex: 999,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Slide-over Panel */}
      <div style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        maxWidth: 480,
        background: 'var(--bg-secondary)',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: 'var(--border-main)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-tertiary)',
        }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-main)', marginBottom: 4 }}>Lead Outreach</h2>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>Manual Prospecting Assistant</div>
          </div>
          <button 
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-md)',
              border: 'var(--border-main)',
              background: 'var(--bg-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
            }}
          >✕</button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Lead Info Card */}
          <div className="glass-panel" style={{ padding: 20, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ 
                width: 56, 
                height: 56, 
                borderRadius: 'var(--radius-lg)', 
                background: 'var(--color-accent-blue)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                fontSize: 24,
                color: '#fff',
                fontWeight: 800
              }}>
                {lead.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-main)', marginBottom: 2 }}>{lead.name}</div>
                <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>{lead.title} at <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{lead.company}</span></div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ padding: '12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: 'var(--border-main)' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-dimmed)', textTransform: 'uppercase', marginBottom: 4 }}>Region</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{lead.region || '—'}</div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: 'var(--border-main)' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-dimmed)', textTransform: 'uppercase', marginBottom: 4 }}>Category</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{lead.role_category || '—'}</div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ marginBottom: 32 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 8 }}>
              🚀 Quick Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <a 
                href={lead.profile} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: '14px',
                  background: 'var(--color-accent-blue)',
                  color: '#fff',
                  borderRadius: 'var(--radius-lg)',
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: 15,
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                  transition: 'transform 0.2s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <svg viewBox="0 0 24 24" width={20} height={20} fill="#fff">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
                Open LinkedIn Profile
              </a>

              <div style={{ marginTop: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>Update Outreach Status</label>
                <select 
                  value={lead.action}
                  onChange={e => handleStatusChange(e.target.value)}
                  disabled={updating}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: 'var(--border-main)',
                    background: 'var(--bg-secondary)',
                    fontSize: 14,
                    fontWeight: 600,
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {ACTION_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt || 'Pending Outreach'}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Outreach Templates */}
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 8 }}>
              📝 Smart Templates
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {TEMPLATES.map((tpl, i) => {
                const text = tpl.text(lead.name, lead.company);
                return (
                  <div key={i} style={{
                    padding: '16px',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-lg)',
                    border: 'var(--border-main)',
                    position: 'relative',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-accent-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {tpl.label}
                      </span>
                      <button 
                        onClick={() => handleCopy(text, tpl.label)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-md)',
                          border: 'none',
                          background: copied === tpl.label ? 'var(--color-accent-mint)' : 'var(--color-primary)',
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {copied === tpl.label ? 'Copied!' : 'Copy Template'}
                      </button>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-main)', lineHeight: 1.6, margin: 0, fontWeight: 400 }}>
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '20px 24px',
          borderTop: 'var(--border-main)',
          background: 'var(--bg-tertiary)',
          textAlign: 'center',
          fontSize: 11,
          color: 'var(--text-dimmed)',
          fontWeight: 500,
        }}>
          Direct LinkedIn messaging embedding is restricted by LinkedIn security. 
          Use templates to speed up your manual outreach.
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
}
