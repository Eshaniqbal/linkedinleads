'use client';

import { useState } from 'react';
import AwsCredentialsModal from './AwsCredentialsModal';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '' },
  { id: 'leads', label: 'All Leads', icon: '' },
  { id: 'processed', label: 'Processed', icon: '' },
  { id: 'analytics', label: 'Analytics', icon: '' },
  { id: 'marketing', label: 'Marketing', icon: '' },
];

interface Props { 
  activeTab: string; 
  setActiveTab: (t: string) => void; 
  totalLeads: number; 
  onCredentialsSaved?: () => void;
}

export default function Navbar({ activeTab, setActiveTab, totalLeads, onCredentialsSaved }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <>
      <nav style={{
        position: 'fixed', 
        top: 16, 
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100,
        width: 'calc(100% - 48px)',
        maxWidth: 1536,
        background: 'rgba(15, 15, 15, 0.92)', 
        backdropFilter: 'blur(12px)',
        border: 'var(--border-main)',
        borderRadius: 'var(--radius-2xl)',
        height: 72, 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 32px',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{ 
          width: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 40, 
              height: 40, 
              background: '#ffffff', 
              borderRadius: 'var(--radius-lg)',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
            }}>
              <svg viewBox="0 0 24 24" width={20} height={20} fill="#000000">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
              </svg>
            </div>
            <div>
              <div style={{ 
                fontWeight: 800, 
                fontSize: 18, 
                color: '#ffffff', 
                fontFamily: "'Inter', sans-serif", 
                letterSpacing: '-0.03em',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                LeadsDash
                <span style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#000000',
                  background: '#ffffff',
                  padding: '2px 8px',
                  borderRadius: '8px',
                }}>v3.0</span>
              </div>
              <div style={{ 
                fontSize: 11, 
                color: 'var(--text-muted)', 
                letterSpacing: '0.08em', 
                textTransform: 'uppercase', 
                fontWeight: 600,
              }}>
                Tactile prospecting
              </div>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            gap: 6, 
            padding: 6, 
            background: 'var(--bg-tertiary)', 
            borderRadius: 'var(--radius-xl)', 
            border: 'var(--border-main)'
          }}>
            {TABS.map(tab => {
              const active = activeTab === tab.id;
              return (
                <button 
                      key={tab.id} 
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        padding: '10px 20px', 
                        borderRadius: 'var(--radius-lg)', 
                        border: 'none', 
                        cursor: 'pointer',
                        background: active ? '#ffffff' : 'transparent',
                        color: active ? '#000000' : 'var(--text-muted)',
                        fontSize: 14, 
                        fontWeight: active ? 700 : 600,
                        fontFamily: "'Inter', sans-serif", 
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        boxShadow: active ? '0 4px 12px rgba(255, 255, 255, 0.2)' : 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.color = '#ffffff';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = 'var(--text-muted)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      <span>{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              fontSize: 13, 
              color: '#ffffff', 
              fontWeight: 700,
              background: 'var(--bg-tertiary)',
              border: 'var(--border-main)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-lg)',
              fontFamily: "'Inter', sans-serif",
            }}>
              Contacts: <span style={{ color: '#ffffff', fontWeight: 800 }}>{totalLeads.toLocaleString()}</span>
            </div>
            <button
                  onClick={() => setIsModalOpen(true)}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-tertiary)',
                    border: 'var(--border-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--bg-tertiary)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}>
              <svg viewBox="0 0 24 24" width={20} height={20} fill="#ffffff">
                <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
              </svg>
            </button>
            <div style={{ 
              width: 38, 
              height: 38, 
              borderRadius: '50%',
              background: '#ffffff', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: 14, 
              fontWeight: 800, 
              color: '#000000',
              border: 'var(--border-main)'
            }}>
              E
            </div>
          </div>
        </div>
      </nav>
      <AwsCredentialsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={() => onCredentialsSaved?.()}
      />
    </>
  );
}
