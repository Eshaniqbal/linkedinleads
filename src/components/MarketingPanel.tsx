'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Papa from 'papaparse';

import StatCard from './StatCard';
import emailTemplates from '../../email-templates.json';

interface USLead {
  name: string;
  address: string;
  website: string;
  email: string;
  email_verified: string;
  email_source: string;
  ACTION?: string;
}

export default function MarketingPanel() {
  const [leads, setLeads] = useState<USLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [subject, setSubject] = useState(() => {
    const saved = localStorage.getItem('marketing_subject');
    return saved || 'Exclusive Opportunity for Your Company';
  });
  const [body, setBody] = useState(() => {
    const saved = localStorage.getItem('marketing_body');
    return saved || '<p>Hi there,</p><p>I noticed your company is doing great things. We have a solution that could help you scale even faster.</p><p>Best regards,</p><p>The Team</p>';
  });
  const editorRef = useRef<HTMLDivElement>(null);
  const [logs, setLogs] = useState<{ email: string; status: string; timestamp: string; error?: string; trackingId?: string }[]>([]);
  const [clicks, setClicks] = useState<any[]>([]);
  const [isSandbox, setIsSandbox] = useState(true);
  const [systemStatus, setSystemStatus] = useState<{ ok: boolean; message: string; isProduction?: boolean; quota?: any } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVerified, setFilterVerified] = useState('all');
  const [page, setPage] = useState(1);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [activeTab, setActiveTab] = useState<'campaign' | 'leads' | 'logs' | 'clicks'>('campaign');

  useEffect(() => {
    localStorage.setItem('marketing_subject', subject);
  }, [subject]);

  useEffect(() => {
    localStorage.setItem('marketing_body', body);
  }, [body]);

  useEffect(() => {
    if (editorRef.current && isInitialLoad) {
      editorRef.current.innerHTML = body;
      setIsInitialLoad(false);
    }
  }, [isInitialLoad, body]);

  async function fetchClicks() {
    try {
      const res = await fetch('/api/marketing/clicks');
      const data = await res.json();
      if (Array.isArray(data)) {
        setClicks(data);
      }
    } catch (err) {
      console.error('Failed to fetch click logs:', err);
    }
  }

  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch('/api/marketing/send', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ checkOnly: true }) 
        });
        const data = await res.json();
        if (data.ok) {
          setSystemStatus({ 
            ok: true, 
            message: data.isProduction ? 'AWS SES Production Ready' : 'AWS SES Connection Ready (Sandbox)',
            isProduction: data.isProduction,
            quota: data.quota
          });
        } else {
          setSystemStatus({ ok: false, message: data.error || 'AWS SES Configuration Error' });
        }
      } catch {
        setSystemStatus({ ok: false, message: 'Failed to connect to marketing API' });
      }
    }
    
    checkStatus();
    fetchLeads();
    fetchLogs();
    fetchClicks();
    
    // Auto-refresh logs and clicks every 3 seconds
    const logInterval = setInterval(() => {
      fetchLogs();
      fetchClicks();
    }, 3000);
    
    return () => clearInterval(logInterval);
  }, []);

  async function fetchLeads() {
    try {
      const res = await fetch('/api/marketing/leads');
      const csvText = await res.text();
      const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
      setLeads(parsed.data as USLead[]);
    } catch (err) {
      console.error('Failed to fetch US leads:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchLogs() {
    try {
      const res = await fetch('/api/marketing/logs');
      const data = await res.json();
      if (Array.isArray(data)) {
        setLogs(data);
      }
    } catch (err) {
      console.error('Failed to fetch marketing logs:', err);
    }
  }

  const validLeads = useMemo(() => leads.filter(l => l.email && l.email.includes('@')), [leads]);

  const filteredLeads = useMemo(() => {
    return leads.filter(l => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || (l.name || '').toLowerCase().includes(q) || (l.email || '').toLowerCase().includes(q) || (l.website || '').toLowerCase().includes(q);
      
      const status = l.ACTION || 'Pending';
      const matchesStatus = filterStatus === 'all' || status === filterStatus;
      
      const verified = l.email_verified === 'true' ? 'verified' : 'unverified';
      const matchesVerified = filterVerified === 'all' || verified === filterVerified;

      return matchesSearch && matchesStatus && matchesVerified;
    });
  }, [leads, searchQuery, filterStatus, filterVerified]);

  const pagedLeads = useMemo(() => {
    const pageSize = 15;
    return filteredLeads.slice((page - 1) * pageSize, page * pageSize);
  }, [filteredLeads, page]);

  const totalPages = Math.ceil(filteredLeads.length / 15);

  const handleSendBatch = async () => {
    if (validLeads.length === 0) return;
    
    setSending(true);
    setProgress({ current: 0, total: validLeads.length });

    try {
      const res = await fetch('/api/marketing/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emails: validLeads.map(l => l.email),
          subject,
          body,
          isSandbox,
        }),
      });
      
      const data = await res.json();
      if (data.results) {
        await fetchLogs();
        await fetchLeads();
      }
    } catch (err) {
      console.error('Failed to send emails:', err);
    } finally {
      setSending(false);
      setTimeout(() => setProgress(null), 3000);
    }
  };

  if (loading) return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      padding: '80px 20px',
      gap: '24px'
    }}>
      <div style={{ 
        width: '48px', 
        height: '48px', 
        borderRadius: '16px', 
        background: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      }}>
        <span style={{ fontSize: '24px' }}></span>
      </div>
      <p style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: 600 }}>
        Loading your marketing suite...
      </p>
    </div>
  );

  // Calculate click stats
  const uniqueTrackingIdsFromClicks = new Set(clicks.map(c => c.id));
  const totalSent = logs.filter(l => l.status === 'sent').length;
  const uniqueClicked = uniqueTrackingIdsFromClicks.size;
  const clickRate = totalSent > 0 ? Math.round((uniqueClicked / totalSent) * 100) : 0;
  
  const tabs = [
    { id: 'campaign', label: 'Campaign', icon: '' },
    { id: 'leads', label: 'Leads', icon: '' },
    { id: 'logs', label: 'Logs', icon: '' },
    { id: 'clicks', label: 'Clicks', icon: '' },
  ];

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '28px', 
      padding: '32px 0' 
    }}>
      {/* Header Section */}
      <div style={{ 
        background: 'var(--bg-secondary)',
        borderRadius: '24px',
        padding: '32px',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden',
        border: 'var(--border-main)'
      }}>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-10%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start', 
            flexWrap: 'wrap', 
            gap: '24px' 
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h1 style={{ 
                fontSize: '36px', 
                fontWeight: 800, 
                color: '#ffffff', 
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                letterSpacing: '-0.02em'
              }}>
                Marketing Suite
              </h1>
              <p style={{ 
                fontSize: '16px', 
                color: 'var(--text-muted)', 
                fontFamily: "'Inter', sans-serif",
                maxWidth: '500px',
                lineHeight: '1.6'
              }}>
                Send personalized campaigns, track opens, clicks, and grow your business with data-driven insights.
              </p>
            </div>
            
            {systemStatus && (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                gap: '12px',
                background: 'var(--bg-tertiary)',
                padding: '20px 24px',
                borderRadius: '16px',
                border: 'var(--border-main)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    background: systemStatus.ok ? '#ffffff' : '#666666',
                    boxShadow: systemStatus.ok ? '0 0 8px #ffffff' : 'none',
                  }} />
                  <span style={{ 
                    fontSize: '14px', 
                    fontWeight: 700, 
                    color: '#ffffff',
                    fontFamily: "'Inter', sans-serif"
                  }}>
                    {systemStatus.ok ? 'System Operational' : 'System Error'}
                  </span>
                </div>
                <p style={{ 
                  fontSize: '13px', 
                  color: 'var(--text-muted)', 
                  margin: 0, 
                  lineHeight: '1.5',
                  fontFamily: "'Inter', sans-serif"
                }}>
                  {systemStatus.message}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '20px' 
      }}>
        <StatCard title="Marketing Leads" value={leads.length.toLocaleString()} icon="📊" subtitle="Total in US database" index={0} accent="#ffffff" />
        <StatCard title="Reachable via Email" value={validLeads.length.toLocaleString()} icon="✉️" subtitle="Valid email addresses" index={1} accent="#ffffff" />
        <StatCard title="Campaign Sent" value={totalSent.toLocaleString()} icon="🚀" subtitle="All-time successfully delivered" index={2} accent="#ffffff" />
        <StatCard title="Link Clicks" value={clicks.length.toLocaleString()} icon="🔗" subtitle="Total links clicked" index={5} accent="#ffffff" />
        <StatCard title="Unique Recipients Clicked" value={uniqueClicked.toLocaleString()} icon="👤" subtitle={`${clickRate}% click rate`} index={6} accent="#ffffff" />
        <StatCard title="Previously Contacted" value={logs.filter(l => l.status === 'skipped').length.toLocaleString()} icon="🛡️" subtitle="Avoided duplicate outreach" index={3} accent="#ffffff" />
      </div>

      {/* Main Content with Tabs */}
      <div style={{ 
        background: 'var(--bg-secondary)',
        border: 'var(--border-main)',
        borderRadius: '24px',
        boxShadow: 'var(--shadow-md)',
        overflow: 'hidden'
      }}>
        {/* Tab Navigation */}
        <div style={{ 
          padding: '16px 20px',
          borderBottom: 'var(--border-main)',
          background: 'var(--bg-tertiary)',
          display: 'flex',
          gap: '8px'
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '10px 20px',
                borderRadius: '12px',
                border: 'none',
                background: activeTab === tab.id 
                  ? '#ffffff' 
                  : 'transparent',
                color: activeTab === tab.id ? '#000000' : 'var(--text-muted)',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                fontFamily: "'Inter', sans-serif",
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: activeTab === tab.id ? '0 4px 12px rgba(255, 255, 255, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-muted)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ padding: '32px' }}>
          {activeTab === 'campaign' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              {/* Left: Campaign Editor */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div>
                  <label style={{ 
                    fontSize: '13px', 
                    fontWeight: 700, 
                    color: 'var(--text-muted)', 
                    display: 'block', 
                    marginBottom: '10px', 
                    fontFamily: "'Inter', sans-serif" 
                  }}>
                    Email Template
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      const template = emailTemplates.find(t => t.id === e.target.value);
                      if (template) {
                        setSubject(template.subject);
                        setBody(template.html);
                        if (editorRef.current) {
                          editorRef.current.innerHTML = template.html;
                        }
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      borderRadius: '14px',
                      border: 'var(--border-main)',
                      background: 'var(--bg-primary)',
                      fontSize: '15px',
                      outline: 'none',
                      cursor: 'pointer',
                      color: '#ffffff',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                  >
                    <option value="">— Select a template —</option>
                    {emailTemplates.map(template => (
                      <option key={template.id} value={template.id} style={{ background: '#0f0f0f', color: '#fff' }}>{template.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ 
                    fontSize: '13px', 
                    fontWeight: 700, 
                    color: 'var(--text-muted)', 
                    display: 'block', 
                    marginBottom: '10px', 
                    fontFamily: "'Inter', sans-serif" 
                  }}>
                    Subject Line
                  </label>
                  <input 
                    type="text" 
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '16px 18px',
                      borderRadius: '14px',
                      border: 'var(--border-main)',
                      background: 'var(--bg-primary)',
                      fontSize: '16px',
                      outline: 'none',
                      fontWeight: 600,
                      color: '#ffffff',
                      transition: 'all 0.2s ease',
                    }}
                    placeholder="Enter a compelling subject line"
                  />
                </div>

                <div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '12px' 
                  }}>
                    <label style={{ 
                      fontSize: '13px', 
                      fontWeight: 700, 
                      color: 'var(--text-muted)', 
                      fontFamily: "'Inter', sans-serif" 
                    }}>
                      Email Body
                    </label>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => {
                          document.execCommand('bold', false);
                          if (editorRef.current) {
                            setBody(editorRef.current.innerHTML);
                          }
                        }}
                        title="Bold"
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: 'var(--border-main)',
                          background: 'var(--bg-tertiary)',
                          cursor: 'pointer',
                          fontWeight: 800,
                          fontSize: '13px',
                          color: '#ffffff',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tertiary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        B
                      </button>
                      <button
                        onClick={() => {
                          document.execCommand('italic', false);
                          if (editorRef.current) {
                            setBody(editorRef.current.innerHTML);
                          }
                        }}
                        title="Italic"
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: 'var(--border-main)',
                          background: 'var(--bg-tertiary)',
                          cursor: 'pointer',
                          fontStyle: 'italic',
                          fontSize: '13px',
                          color: '#ffffff',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tertiary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        I
                      </button>
                      <button
                        onClick={() => {
                          document.execCommand('underline', false);
                          if (editorRef.current) {
                            setBody(editorRef.current.innerHTML);
                          }
                        }}
                        title="Underline"
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: 'var(--border-main)',
                          background: 'var(--bg-tertiary)',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          fontSize: '13px',
                          color: '#ffffff',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tertiary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        U
                      </button>
                      <button
                        onClick={() => {
                          document.execCommand('insertUnorderedList', false);
                          if (editorRef.current) {
                            setBody(editorRef.current.innerHTML);
                          }
                        }}
                        title="Bullet List"
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: 'var(--border-main)',
                          background: 'var(--bg-tertiary)',
                          cursor: 'pointer',
                          fontSize: '13px',
                          color: '#ffffff',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tertiary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        •
                      </button>
                      <button
                        onClick={() => {
                          const url = prompt('Enter URL:');
                          if (url) {
                            document.execCommand('createLink', false, url);
                          }
                          if (editorRef.current) {
                            setBody(editorRef.current.innerHTML);
                          }
                        }}
                        title="Link"
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: 'var(--border-main)',
                          background: 'var(--bg-tertiary)',
                          cursor: 'pointer',
                          fontSize: '13px',
                          color: '#ffffff',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tertiary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        🔗
                      </button>
                    </div>
                  </div>
                  <div
                    ref={editorRef}
                    id="email-body"
                    contentEditable
                    onInput={(e) => {
                      setBody(e.currentTarget.innerHTML);
                    }}
                    style={{
                      width: '100%',
                      minHeight: '320px',
                      padding: '20px',
                      borderRadius: '16px',
                      border: 'var(--border-main)',
                      background: 'var(--bg-primary)',
                      fontSize: '15px',
                      outline: 'none',
                      lineHeight: '1.7',
                      color: '#ffffff',
                      transition: 'all 0.2s ease',
                    }}
                  />
                </div>

                <div style={{ 
                  padding: '24px', 
                  background: 'var(--bg-tertiary)',
                  borderRadius: '18px', 
                  border: 'var(--border-main)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    <input 
                      type="checkbox" 
                      checked={isSandbox} 
                      onChange={e => setIsSandbox(e.target.checked)} 
                      id="sandbox-toggle" 
                      style={{ 
                        width: '20px', 
                        height: '20px', 
                        cursor: 'pointer', 
                        accentColor: '#ffffff' 
                      }}
                    />
                    <label htmlFor="sandbox-toggle" style={{ 
                      fontSize: '15px', 
                      fontWeight: 800, 
                      color: '#ffffff', 
                      cursor: 'pointer', 
                      fontFamily: "'Inter', sans-serif" 
                    }}>
                      {isSandbox ? '✅ Safety Sandbox Enabled' : '⚠️ DANGER: Production Mode'}
                    </label>
                  </div>
                  <p style={{ 
                    fontSize: '14px', 
                    color: 'var(--text-muted)', 
                    margin: 0, 
                    lineHeight: '1.6', 
                    fontWeight: 500, 
                    fontFamily: "'Inter', sans-serif" 
                  }}>
                    {isSandbox 
                      ? 'All emails are currently redirected to eshan@nogap.ai. No real leads will be contacted.' 
                      : 'Emails will be sent to the real lead addresses. Use with extreme caution.'}
                  </p>
                </div>

                {progress && (
                  <div style={{ padding: '20px', background: 'var(--bg-tertiary)', borderRadius: '16px', border: 'var(--border-main)' }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      fontSize: '14px', 
                      fontWeight: 800, 
                      marginBottom: '12px', 
                      color: '#ffffff', 
                      fontFamily: "'Inter', sans-serif" 
                    }}>
                      <span>Processing Campaign...</span>
                      <span>{Math.round((progress.current / progress.total) * 100)}%</span>
                    </div>
                    <div style={{ 
                      height: '10px', 
                      background: 'var(--bg-primary)', 
                      borderRadius: '12px', 
                      overflow: 'hidden', 
                      border: 'var(--border-main)' 
                    }}>
                      <div style={{ 
                        height: '100%', 
                        width: `${(progress.current / progress.total) * 100}%`, 
                        background: '#ffffff',
                        transition: 'width 0.4s cubic-bezier(0.4, 0, 0.3, 1)',
                      }} />
                    </div>
                    <p style={{ 
                      fontSize: '13px', 
                      color: 'var(--text-muted)', 
                      marginTop: '12px', 
                      textAlign: 'center', 
                      fontWeight: 500, 
                      fontFamily: "'Inter', sans-serif" 
                    }}>
                      Applying 600ms gap between sends to respect rate limits
                    </p>
                  </div>
                )}

                <button 
                  onClick={handleSendBatch}
                  disabled={sending || validLeads.length === 0}
                  style={{
                    width: '100%',
                    padding: '18px 28px',
                    borderRadius: '16px',
                    background: sending || validLeads.length === 0 
                      ? 'var(--bg-tertiary)' 
                      : '#ffffff',
                    color: sending || validLeads.length === 0 
                      ? 'var(--text-dimmed)' 
                      : '#000000',
                    fontWeight: 800,
                    fontSize: '16px',
                    border: 'none',
                    cursor: sending || validLeads.length === 0 
                      ? 'not-allowed' 
                      : 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    fontFamily: "'Inter', sans-serif",
                    boxShadow: sending || validLeads.length === 0 
                      ? 'none' 
                      : '0 20px 40px -15px rgba(255, 255, 255, 0.4)',
                    letterSpacing: '-0.01em'
                  }}
                  onMouseEnter={(e) => {
                    if (!sending && validLeads.length > 0) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 24px 48px -15px rgba(255, 255, 255, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!sending && validLeads.length > 0) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 20px 40px -15px rgba(255, 255, 255, 0.4)';
                    }
                  }}
                >
                  {sending ? '⏳ Sending Campaign...' : `🚀 Send to ${validLeads.length} Leads`}
                </button>
              </div>

              {/* Right: Campaign Preview & Stats */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ 
                  background: 'var(--bg-primary)',
                  border: 'var(--border-main)',
                  borderRadius: '20px',
                  padding: '28px',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <h3 style={{ 
                    fontSize: '16px', 
                    fontWeight: 800, 
                    color: '#ffffff', 
                    marginBottom: '16px',
                    fontFamily: "'Inter', sans-serif"
                  }}>
                    Recipient Preview
                  </h3>
                  <div style={{ 
                    background: 'var(--bg-tertiary)', 
                    borderRadius: '14px', 
                    padding: '16px', 
                    border: 'var(--border-main)'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>From:</span>
                        <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: 600 }}>Your Team</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Subject:</span>
                        <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700 }}>{subject || 'No subject'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ 
                  background: '#ffffff',
                  borderRadius: '20px',
                  padding: '28px',
                  color: '#000000',
                  boxShadow: 'var(--shadow-xl)'
                }}>
                  <h3 style={{ 
                    fontSize: '16px', 
                    fontWeight: 800, 
                    marginBottom: '16px',
                    fontFamily: "'Inter', sans-serif"
                  }}>
                    Campaign Metrics
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ 
                      background: 'rgba(0, 0, 0, 0.05)', 
                      padding: '16px', 
                      borderRadius: '14px', 
                      border: '1px solid rgba(0, 0, 0, 0.1)'
                    }}>
                      <div style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>{validLeads.length}</div>
                      <div style={{ fontSize: '13px', opacity: 0.8 }}>Total Recipients</div>
                    </div>
                    <div style={{ 
                      background: 'rgba(0, 0, 0, 0.05)', 
                      padding: '16px', 
                      borderRadius: '14px', 
                      border: '1px solid rgba(0, 0, 0, 0.1)'
                    }}>
                      <div style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>{logs.length}</div>
                      <div style={{ fontSize: '13px', opacity: 0.8 }}>Previous Sends</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: '1 1 280px' }}>
                  <span style={{ 
                    position: 'absolute', 
                    left: '16px', 
                    top: '50%', 
                    transform: 'translateY(-50%)', 
                    fontSize: '14px', 
                    opacity: 0.6 
                  }}>🔍</span>
                  <input
                    type="text" 
                    placeholder="Search by name, email, or website..."
                    value={searchQuery} 
                    onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                    style={{
                      width: '100%',
                      padding: '12px 16px 12px 44px',
                      borderRadius: '14px',
                      border: 'var(--border-main)',
                      background: 'var(--bg-primary)',
                      fontSize: '14px',
                      outline: 'none',
                      color: '#ffffff',
                      transition: 'all 0.2s ease',
                    }}
                  />
                </div>

                <select
                  value={filterStatus}
                  onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '14px',
                    border: 'var(--border-main)',
                    background: 'var(--bg-primary)',
                    fontSize: '14px',
                    outline: 'none',
                    cursor: 'pointer',
                    minWidth: '140px',
                    fontWeight: 600,
                    color: '#ffffff'
                  }}
                >
                  <option value="all" style={{ background: '#0f0f0f', color: '#fff' }}>All Status</option>
                  <option value="Pending" style={{ background: '#0f0f0f', color: '#fff' }}>Pending</option>
                  <option value="Messaged" style={{ background: '#0f0f0f', color: '#fff' }}>Messaged</option>
                </select>

                <select
                  value={filterVerified}
                  onChange={e => { setFilterVerified(e.target.value); setPage(1); }}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '14px',
                    border: 'var(--border-main)',
                    background: 'var(--bg-primary)',
                    fontSize: '14px',
                    outline: 'none',
                    cursor: 'pointer',
                    minWidth: '140px',
                    fontWeight: 600,
                    color: '#ffffff'
                  }}
                >
                  <option value="all" style={{ background: '#0f0f0f', color: '#fff' }}>All Emails</option>
                  <option value="verified" style={{ background: '#0f0f0f', color: '#fff' }}>Verified Only</option>
                  <option value="unverified" style={{ background: '#0f0f0f', color: '#fff' }}>Unverified</option>
                </select>

                {(searchQuery || filterStatus !== 'all' || filterVerified !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilterStatus('all');
                      setFilterVerified('all');
                      setPage(1);
                    }}
                    style={{
                      padding: '12px 20px',
                      borderRadius: '14px',
                      border: 'var(--border-main)',
                      background: 'var(--bg-tertiary)',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'var(--bg-tertiary)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    Reset
                  </button>
                )}

                <div style={{ 
                  padding: '10px 16px', 
                  background: '#ffffff', 
                  borderRadius: '14px', 
                  color: '#000000', 
                  fontSize: '13px', 
                  fontWeight: 700 
                }}>
                  {filteredLeads.length.toLocaleString()} Leads
                </div>
              </div>

              <div style={{ 
                overflowX: 'auto', 
                border: 'var(--border-main)', 
                borderRadius: '18px', 
                background: 'var(--bg-primary)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ 
                      background: 'var(--bg-tertiary)', 
                      borderBottom: 'var(--border-main)' 
                    }}>
                      <th style={{ 
                        padding: '16px 18px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: 800, 
                        color: 'var(--text-muted)', 
                        textTransform: 'uppercase', 
                        letterSpacing: '0.05em',
                        fontFamily: "'Inter', sans-serif"
                      }}>
                        Company
                      </th>
                      <th style={{ 
                        padding: '16px 18px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: 800, 
                        color: 'var(--text-muted)', 
                        textTransform: 'uppercase', 
                        letterSpacing: '0.05em',
                        fontFamily: "'Inter', sans-serif"
                      }}>
                        Email
                      </th>
                      <th style={{ 
                        padding: '16px 18px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: 800, 
                        color: 'var(--text-muted)', 
                        textTransform: 'uppercase', 
                        letterSpacing: '0.05em',
                        fontFamily: "'Inter', sans-serif"
                      }}>
                        Status
                      </th>
                      <th style={{ 
                        padding: '16px 18px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: 800, 
                        color: 'var(--text-muted)', 
                        textTransform: 'uppercase', 
                        letterSpacing: '0.05em',
                        fontFamily: "'Inter', sans-serif"
                      }}>
                        Verified
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedLeads.map((lead, i) => (
                      <tr 
                        key={i} 
                        style={{ 
                          borderBottom: 'var(--border-main)', 
                          transition: 'all 0.2s ease', 
                          background: i % 2 === 0 ? 'transparent' : 'var(--bg-tertiary)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'var(--bg-tertiary)'}
                      >
                        <td style={{ 
                          padding: '14px 18px', 
                          fontSize: '14px', 
                          fontWeight: 600, 
                          color: '#ffffff',
                          fontFamily: "'Inter', sans-serif"
                        }}>
                          {lead.name || '—'}
                        </td>
                        <td style={{ 
                          padding: '14px 18px', 
                          fontSize: '14px', 
                          color: 'var(--text-muted)', 
                          fontWeight: 500,
                          fontFamily: "'Inter', sans-serif"
                        }}>
                          {lead.email || '—'}
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '6px 12px',
                            borderRadius: '10px',
                            fontSize: '12px',
                            fontWeight: 700,
                            background: lead.ACTION 
                              ? 'rgba(255, 255, 255, 0.1)' 
                              : 'rgba(255, 255, 255, 0.05)',
                            color: '#ffffff',
                            border: 'var(--border-main)'
                          }}>
                            {lead.ACTION || 'Pending'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          {lead.email_verified === 'true' ? (
                            <span style={{ 
                              color: '#ffffff', 
                              fontSize: '13px', 
                              fontWeight: 700, 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '6px' 
                            }}>
                              <span style={{ 
                                width: '8px', 
                                height: '8px', 
                                borderRadius: '50%', 
                                background: '#ffffff'
                              }} />
                              Verified
                            </span>
                          ) : (
                            <span style={{ 
                              color: 'var(--text-dimmed)', 
                              fontSize: '13px', 
                              fontWeight: 500 
                            }}>
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 0 && (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '8px 4px' 
                }}>
                  <span style={{ 
                    fontSize: '14px', 
                    color: 'var(--text-muted)', 
                    fontWeight: 600,
                    fontFamily: "'Inter', sans-serif"
                  }}>
                    Showing {((page - 1) * 15 + 1)}–{Math.min(page * 15, filteredLeads.length)} of {filteredLeads.length.toLocaleString()} leads
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => setPage(p => Math.max(1, p - 1))} 
                      disabled={page === 1}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '12px',
                        border: 'var(--border-main)',
                        background: page === 1 ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                        fontSize: '14px',
                        fontWeight: 700,
                        cursor: page === 1 ? 'not-allowed' : 'pointer',
                        color: page === 1 ? 'var(--text-dimmed)' : '#ffffff',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                      onMouseEnter={(e) => {
                        if (page !== 1) {
                          e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (page !== 1) {
                          e.currentTarget.style.background = 'var(--bg-secondary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      ← Previous
                    </button>
                    <button 
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                      disabled={page === totalPages}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '12px',
                        border: 'var(--border-main)',
                        background: page === totalPages ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                        fontSize: '14px',
                        fontWeight: 700,
                        cursor: page === totalPages ? 'not-allowed' : 'pointer',
                        color: page === totalPages ? 'var(--text-dimmed)' : '#ffffff',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                      onMouseEnter={(e) => {
                        if (page !== totalPages) {
                          e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (page !== totalPages) {
                          e.currentTarget.style.background = 'var(--bg-secondary)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'logs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ 
                display: 'flex', 
                gap: '12px', 
                flexWrap: 'wrap' 
              }}>
                <div style={{ 
                  padding: '12px 18px', 
                  background: 'rgba(255, 255, 255, 0.1)', 
                  borderRadius: '14px', 
                  fontSize: '14px', 
                  fontWeight: 700, 
                  color: '#ffffff',
                  border: 'var(--border-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  ✓ Sent: {logs.filter((l: any) => l.status === 'sent').length}
                </div>
                <div style={{ 
                  padding: '12px 18px', 
                  background: 'rgba(255, 255, 255, 0.08)', 
                  borderRadius: '14px', 
                  fontSize: '14px', 
                  fontWeight: 700, 
                  color: '#ffffff',
                  border: 'var(--border-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  ⏭ Skipped: {logs.filter((l: any) => l.status === 'skipped').length}
                </div>
                <div style={{ 
                  padding: '12px 18px', 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  borderRadius: '14px', 
                  fontSize: '14px', 
                  fontWeight: 700, 
                  color: '#ffffff',
                  border: 'var(--border-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  ✗ Failed: {logs.filter((l: any) => l.status === 'failed').length}
                </div>
              </div>

              <div style={{ 
                maxHeight: '600px', 
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                {logs.length === 0 ? (
                  <div style={{ 
                    padding: '60px 20px', 
                    textAlign: 'center', 
                    color: 'var(--text-dimmed)', 
                    fontSize: '16px', 
                    fontWeight: 500,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    alignItems: 'center',
                    background: 'var(--bg-primary)',
                    borderRadius: '18px',
                    border: 'var(--border-main)'
                  }}>
                    <div style={{ fontSize: '56px' }}>📭</div>
                    <p>No messages sent yet. Start your first campaign in the Campaign tab!</p>
                  </div>
                ) : (
                  logs.map((log: any, i) => {
                    const associatedLead = leads.find(l => l.email === log.email);
                    return (
                      <div key={i} style={{
                        padding: '18px 22px',
                        borderRadius: '16px',
                        background: 'var(--bg-primary)',
                        border: 'var(--border-main)',
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'flex-start',
                        transition: 'all 0.2s ease',
                        boxShadow: 'var(--shadow-sm)'
                      }}>
                        <div style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px',
                          flexShrink: 0,
                          background: log.status === 'sent' 
                            ? 'rgba(255, 255, 255, 0.1)' 
                            : log.status === 'skipped' 
                              ? 'rgba(255, 255, 255, 0.08)' 
                              : 'rgba(255, 255, 255, 0.05)'
                        }}>
                          {log.status === 'sent' ? '✓' : log.status === 'skipped' ? '⏭' : '✗'}
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'flex-start', 
                            gap: '12px',
                            flexWrap: 'wrap'
                          }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ 
                                fontSize: '15px', 
                                fontWeight: 800, 
                                color: '#ffffff',
                                fontFamily: "'Inter', sans-serif"
                              }}>
                                {associatedLead?.name || log.email}
                              </span>
                              <span style={{ 
                                fontSize: '13px', 
                                fontWeight: 600, 
                                color: 'var(--text-muted)',
                                fontFamily: "'Inter', sans-serif"
                              }}>
                                {log.email}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                              <span style={{
                                fontSize: '12px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                padding: '6px 12px',
                                borderRadius: '10px',
                                background: log.status === 'sent' 
                                  ? 'rgba(255, 255, 255, 0.1)' 
                                  : log.status === 'skipped' 
                                    ? 'rgba(255, 255, 255, 0.08)' 
                                    : 'rgba(255, 255, 255, 0.05)',
                                color: '#ffffff',
                                border: 'var(--border-main)'
                              }}>
                                {log.status}
                              </span>
                              {log.trackingId && clicks.some(c => c.id === log.trackingId) && (
                                <span style={{
                                  fontSize: '12px',
                                  fontWeight: 800,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.5px',
                                  padding: '6px 12px',
                                  borderRadius: '10px',
                                  background: 'rgba(255, 255, 255, 0.12)',
                                  color: '#ffffff',
                                  border: 'var(--border-main)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px'
                                }}>
                                  🔗 Clicked
                                </span>
                              )}
                            </div>
                          </div>
                          <div style={{ 
                            fontSize: '14px', 
                            color: 'var(--text-muted)', 
                            display: 'flex', 
                            gap: '12px', 
                            flexWrap: 'wrap', 
                            alignItems: 'center'
                          }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '13px', opacity: 0.8 }}>📤 To:</span> {log.recipient}
                              {log.recipient !== log.email && log.recipient && (
                                <span style={{ 
                                  fontSize: '11px', 
                                  padding: '3px 8px', 
                                  background: 'rgba(255, 255, 255, 0.1)', 
                                  color: '#ffffff', 
                                  borderRadius: '6px',
                                  fontWeight: 700,
                                  border: 'var(--border-main)'
                                }}>
                                  Sandbox
                                </span>
                              )}
                            </span>
                          </div>
                          {log.messageId && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: 'var(--text-dimmed)', 
                              fontFamily: 'monospace' 
                            }}>
                              {log.messageId.substring(0, 40)}...
                            </div>
                          )}
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: 'var(--text-dimmed)', 
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          alignItems: 'flex-end'
                        }}>
                          <div style={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontWeight: 600,
                            background: 'var(--bg-tertiary)',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            border: 'var(--border-main)'
                          }}>
                            <span style={{ fontSize: '13px', opacity: 0.8 }}>🕐</span>
                            {log.timestamp}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === 'clicks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ 
                display: 'flex', 
                gap: '12px', 
                flexWrap: 'wrap' 
              }}>
                <div style={{ 
                  padding: '12px 18px', 
                  background: 'rgba(255, 255, 255, 0.1)', 
                  borderRadius: '14px', 
                  fontSize: '14px', 
                  fontWeight: 700, 
                  color: '#ffffff',
                  border: 'var(--border-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  🔗 Total Clicks: {clicks.length}
                </div>
                <div style={{ 
                  padding: '12px 18px', 
                  background: 'rgba(255, 255, 255, 0.08)', 
                  borderRadius: '14px', 
                  fontSize: '14px', 
                  fontWeight: 700, 
                  color: '#ffffff',
                  border: 'var(--border-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  👤 Unique Clickers: {uniqueClicked}
                </div>
              </div>

              <div style={{ 
                maxHeight: '600px', 
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                {clicks.length === 0 ? (
                  <div style={{ 
                    padding: '60px 20px', 
                    textAlign: 'center', 
                    color: 'var(--text-dimmed)', 
                    fontSize: '16px', 
                    fontWeight: 500,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    alignItems: 'center',
                    background: 'var(--bg-primary)',
                    borderRadius: '18px',
                    border: 'var(--border-main)'
                  }}>
                    <div style={{ fontSize: '56px' }}>🔍</div>
                    <p>No links clicked yet. Send a campaign in the Campaign tab!</p>
                  </div>
                ) : (
                  clicks.slice().reverse().map((click: any, i) => {
                    const associatedEmail = logs.find(l => l.trackingId === click.id);
                    const associatedLead = leads.find(l => l.email === associatedEmail?.email);
                    return (
                      <div key={i} style={{
                        padding: '18px 22px',
                        borderRadius: '16px',
                        background: 'var(--bg-primary)',
                        border: 'var(--border-main)',
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'flex-start',
                        transition: 'all 0.2s ease',
                        boxShadow: 'var(--shadow-sm)'
                      }}>
                        <div style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px',
                          flexShrink: 0,
                          background: 'rgba(255, 255, 255, 0.1)'
                        }}>
                          🔗
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'flex-start', 
                            gap: '12px',
                            flexWrap: 'wrap'
                          }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ 
                                fontSize: '15px', 
                                fontWeight: 800, 
                                color: '#ffffff',
                                fontFamily: "'Inter', sans-serif"
                              }}>
                                {associatedLead?.name || associatedEmail?.email || 'Unknown recipient'}
                              </span>
                              <span style={{ 
                                fontSize: '13px', 
                                fontWeight: 600, 
                                color: 'var(--text-muted)',
                                fontFamily: "'Inter', sans-serif"
                              }}>
                                {associatedEmail?.email || ''}
                              </span>
                            </div>
                          </div>
                          {click.url && (
                            <div style={{ 
                              fontSize: '14px', 
                              color: 'var(--text-muted)', 
                              wordBreak: 'break-all',
                              background: 'var(--bg-tertiary)',
                              padding: '12px',
                              borderRadius: '12px',
                              marginTop: '8px',
                              border: 'var(--border-main)'
                            }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '13px', opacity: 0.8 }}>🌐</span>
                                {click.url}
                              </span>
                            </div>
                          )}
                          {click.userAgent && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: 'var(--text-dimmed)', 
                              fontFamily: 'monospace',
                              marginTop: '6px'
                            }}>
                              {click.userAgent.substring(0, 100)}...
                            </div>
                          )}
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: 'var(--text-dimmed)', 
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          alignItems: 'flex-end'
                        }}>
                          <div style={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontWeight: 600,
                            background: 'var(--bg-tertiary)',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            border: 'var(--border-main)'
                          }}>
                            <span style={{ fontSize: '13px', opacity: 0.8 }}>🕐</span>
                            {new Date(click.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
