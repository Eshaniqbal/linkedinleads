'use client';

import { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';

import StatCard from './StatCard';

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
  const [subject, setSubject] = useState('Exclusive Opportunity for Your Company');
  const [body, setBody] = useState('<p>Hi there,</p><p>I noticed your company is doing great things. We have a solution that could help you scale even faster.</p><p>Best regards,</p><p>The Team</p>');
  const [logs, setLogs] = useState<{ email: string; status: string; timestamp: string; error?: string }[]>([]);
  const [isSandbox, setIsSandbox] = useState(true);
  const [systemStatus, setSystemStatus] = useState<{ ok: boolean; message: string; isProduction?: boolean; quota?: any } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVerified, setFilterVerified] = useState('all');
  const [page, setPage] = useState(1);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const pageSize = 15;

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
          // If we detect production, we might want to default sandbox to false, 
          // but for safety let's keep it true and let user toggle.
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
    return filteredLeads.slice((page - 1) * pageSize, page * pageSize);
  }, [filteredLeads, page]);

  const totalPages = Math.ceil(filteredLeads.length / pageSize);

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
        // Fetch fresh logs and leads from the server after sending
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

  if (loading) return <div>Loading marketing leads...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Marketing Dashboard Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
        <StatCard title="Marketing Leads" value={leads.length.toLocaleString()} icon="📊" subtitle="Total in US database" index={0} accent="var(--color-accent-blue)" />
        <StatCard title="Reachable via Email" value={validLeads.length.toLocaleString()} icon="✉️" subtitle="Valid email addresses" index={1} accent="var(--color-accent-mint)" />
        <StatCard title="Campaign Sent" value={logs.filter(l => l.status === 'sent').length.toLocaleString()} icon="🚀" subtitle="All-time successfully delivered" index={2} accent="var(--color-accent-purple)" />
        <StatCard title="Previously Contacted" value={logs.filter(l => l.status === 'skipped').length.toLocaleString()} icon="🛡️" subtitle="Avoided duplicate outreach" index={3} accent="var(--color-accent-amber)" />
        <StatCard title="Delivery Failures" value={logs.filter(l => l.status === 'failed').length.toLocaleString()} icon="⚠️" subtitle="All-time encountered issues" index={4} accent="var(--color-accent-rose)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Main Leads Table */}
          <div className="glass-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>Marketing Leads Database</h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                  Matches: <span style={{ color: 'var(--color-accent-blue)' }}>{filteredLeads.length.toLocaleString()}</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                {/* Search */}
                <div style={{ position: 'relative', flex: '1 1 200px' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 13, opacity: 0.6 }}>🔍</span>
                  <input
                    type="text" 
                    placeholder="Search leads..."
                    value={searchQuery} 
                    onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                    style={{
                      width: '100%',
                      padding: '8px 12px 8px 34px',
                      borderRadius: 'var(--radius-md)',
                      border: 'var(--border-main)',
                      background: 'var(--bg-primary)',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={filterStatus}
                  onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: 'var(--border-main)',
                    background: 'var(--bg-primary)',
                    fontSize: 13,
                    outline: 'none',
                    cursor: 'pointer',
                    minWidth: 140,
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Messaged">Messaged</option>
                </select>

                {/* Verified Filter */}
                <select
                  value={filterVerified}
                  onChange={e => { setFilterVerified(e.target.value); setPage(1); }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: 'var(--border-main)',
                    background: 'var(--bg-primary)',
                    fontSize: 13,
                    outline: 'none',
                    cursor: 'pointer',
                    minWidth: 140,
                  }}
                >
                  <option value="all">All Emails</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Unverified</option>
                </select>

                {/* Reset Button */}
                {(searchQuery || filterStatus !== 'all' || filterVerified !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilterStatus('all');
                      setFilterVerified('all');
                      setPage(1);
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-tertiary)',
                      border: 'var(--border-main)',
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div style={{ overflowX: 'auto', border: 'var(--border-main)', borderRadius: 'var(--radius-md)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-tertiary)', borderBottom: 'var(--border-main)' }}>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Company</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedLeads.map((lead, i) => (
                    <tr key={i} style={{ borderBottom: 'var(--border-main)', transition: 'background 0.2s ease' }}>
                      <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{lead.name || '—'}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{lead.email || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 11,
                          fontWeight: 600,
                          background: lead.ACTION ? 'rgba(37, 99, 235, 0.1)' : 'rgba(148, 163, 184, 0.1)',
                          color: lead.ACTION ? 'var(--color-accent-blue)' : 'var(--text-dimmed)',
                          border: '1px solid currentColor'
                        }}>
                          {lead.ACTION || 'Pending'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {lead.email_verified === 'true' ? (
                          <span style={{ color: 'var(--color-accent-mint)', fontSize: 12, fontWeight: 700 }}>✓ Verified</span>
                        ) : (
                          <span style={{ color: 'var(--text-dimmed)', fontSize: 12 }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, filteredLeads.length)} of {filteredLeads.length} leads
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))} 
                  disabled={page === 1}
                  style={{ padding: '6px 12px', borderRadius: 'var(--radius-md)', border: 'var(--border-main)', background: 'var(--bg-secondary)', fontSize: 12, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                >
                  Prev
                </button>
                <button 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                  disabled={page === totalPages}
                  style={{ padding: '6px 12px', borderRadius: 'var(--radius-md)', border: 'var(--border-main)', background: 'var(--bg-secondary)', fontSize: 12, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Tracking Section */}
          <div className="glass-panel" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Live Delivery Tracking</h2>
            <div style={{ 
              maxHeight: 300, 
              overflowY: 'auto',
              border: 'var(--border-main)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-primary)',
            }}>
              {logs.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-dimmed)', fontSize: 14 }}>
                  No messages sent yet. Logs will appear here in real-time.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)', borderBottom: 'var(--border-main)' }}>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Timestamp</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Lead Email</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sent To</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log: any, i) => (
                      <tr key={i} style={{ borderBottom: 'var(--border-main)' }}>
                        <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-dimmed)' }}>{log.timestamp}</td>
                        <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{log.email}</td>
                        <td style={{ padding: '12px 16px', fontSize: 12, color: log.recipient === log.email ? 'var(--text-muted)' : 'var(--color-accent-amber)', fontWeight: 500 }}>
                          {log.recipient || '—'}
                          {log.recipient !== log.email && log.recipient && (
                            <span style={{ fontSize: 10, display: 'block', opacity: 0.7 }}>(Sandbox Redirect)</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: 11,
                              fontWeight: 700,
                              width: 'fit-content',
                              background: log.status === 'sent' ? 'rgba(5, 150, 105, 0.1)' : log.status === 'skipped' ? 'rgba(217, 119, 6, 0.1)' : 'rgba(225, 29, 72, 0.1)',
                              color: log.status === 'sent' ? 'var(--color-accent-mint)' : log.status === 'skipped' ? 'var(--color-accent-amber)' : 'var(--color-accent-rose)',
                            }}>
                              {log.status.toUpperCase()}
                            </span>
                            {(log.error || log.reason) && (
                              <span style={{ fontSize: 11, color: log.status === 'skipped' ? 'var(--text-muted)' : 'var(--color-accent-rose)', fontWeight: 500 }}>
                                {log.code ? `[${log.code}] ` : ''}{log.error || log.reason}
                              </span>
                            )}
                            {log.messageId && (
                              <span style={{ fontSize: 10, color: 'var(--text-dimmed)', fontFamily: 'monospace' }}>
                                ID: {log.messageId.split('-')[0]}...
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Campaign Control Sidebar */}
        <div className="glass-panel" style={{ padding: 24, position: 'sticky', top: 100 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Campaign Control</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {systemStatus && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 8, 
                padding: '10px 12px', 
                borderRadius: 'var(--radius-md)', 
                fontSize: 12, 
                fontWeight: 600,
                background: systemStatus.ok ? 'rgba(5, 150, 105, 0.1)' : 'rgba(225, 29, 72, 0.1)',
                color: systemStatus.ok ? 'var(--color-accent-mint)' : 'var(--color-accent-rose)',
                border: `1px solid ${systemStatus.ok ? 'rgba(5, 150, 105, 0.2)' : 'rgba(225, 29, 72, 0.2)'}`
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }} />
                {systemStatus.message}
              </div>
            )}

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Subject Line</label>
              <input 
                type="text" 
                value={subject}
                onChange={e => setSubject(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: 'var(--border-main)', background: 'var(--bg-primary)', fontSize: 13, outline: 'none' }}
              />
            </div>
            
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Email Body (HTML)</label>
              <textarea 
                value={body}
                onChange={e => setBody(e.target.value)}
                style={{ width: '100%', height: 120, padding: '10px', borderRadius: 'var(--radius-md)', border: 'var(--border-main)', background: 'var(--bg-primary)', fontSize: 13, outline: 'none', resize: 'none' }}
              />
            </div>

            <div style={{ 
              padding: '16px', 
              background: isSandbox ? 'rgba(217, 119, 6, 0.05)' : 'rgba(225, 29, 72, 0.05)', 
              borderRadius: 'var(--radius-lg)', 
              borderWidth: 1,
              borderStyle: 'solid',
              borderColor: isSandbox ? 'rgba(217, 119, 6, 0.2)' : 'rgba(225, 29, 72, 0.2)',
              borderLeftWidth: 4,
              borderLeftColor: isSandbox ? 'var(--color-accent-amber)' : 'var(--color-accent-rose)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <input 
                  type="checkbox" 
                  checked={isSandbox} 
                  onChange={e => setIsSandbox(e.target.checked)} 
                  id="sandbox-toggle" 
                  style={{ width: 16, height: 16, cursor: 'pointer' }}
                />
                <label htmlFor="sandbox-toggle" style={{ fontSize: 13, fontWeight: 700, color: isSandbox ? 'var(--color-accent-amber)' : 'var(--color-accent-rose)', cursor: 'pointer' }}>
                  {isSandbox ? 'Safety Sandbox Enabled' : 'DANGER: Production Mode'}
                </label>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-main)', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
                {isSandbox 
                  ? 'All emails are currently redirected to eshan@nogap.ai. No real leads will be contacted.' 
                  : 'Emails will be sent to the REAL lead addresses. Use with extreme caution!'}
              </p>
              
              {!isSandbox && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-main)', fontWeight: 700, marginBottom: 6 }}>
                    Gmail Delivery Checklist:
                  </p>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 10, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <li>Ensure <code style={{ color: 'var(--color-accent-blue)' }}>mail@comm.nogap.ai</code> is verified in SES</li>
                    <li>Verify SPF, DKIM, and DMARC records are set in your DNS</li>
                    <li>Gmail blocks domains without proper authentication records</li>
                  </ul>
                </div>
              )}
            </div>

            {progress && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-main)' }}>Processing Batch...</span>
                  <span style={{ color: 'var(--color-accent-blue)' }}>{Math.round((progress.current / progress.total) * 100)}%</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden', border: 'var(--border-main)' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${(progress.current / progress.total) * 100}%`, 
                    background: 'var(--color-accent-blue)',
                    transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                  }} />
                </div>
                <p style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 6, textAlign: 'center', fontWeight: 500 }}>
                  Applying 600ms gap between sends to respect rate limits
                </p>
              </div>
            )}

            <button 
              onClick={handleSendBatch}
              disabled={sending || validLeads.length === 0}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: sending ? 'var(--bg-tertiary)' : 'var(--color-primary)',
                color: '#fff',
                fontWeight: 700,
                border: 'none',
                cursor: sending ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {sending ? 'Sending Batch...' : `Send to ${validLeads.length} Leads`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
