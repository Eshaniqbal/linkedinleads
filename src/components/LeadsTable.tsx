'use client';

import { useState, useMemo, useCallback } from 'react';
import type { Lead, CategoryBreakdown, AssigneeStats } from '@/lib/parseLeads';

interface Props {
  leads: (Lead & { _rowIndex: number })[];
  allLeads: Lead[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterAssignee: string;
  setFilterAssignee: (a: string) => void;
  filterCategory: string;
  setFilterCategory: (c: string) => void;
  filterAction: string;
  setFilterAction: (a: string) => void;
  assigneeStats: AssigneeStats[];
  categoryBreakdown: CategoryBreakdown[];
  onUpdateLead: (rowIndex: number, field: 'action' | 'actioned_by' | 'assigned_to', value: string) => Promise<void>;
}

const ACTION_OPTIONS = ['', 'Select', 'Messaged', 'Connected', 'Replied', 'Meeting Booked', 'Not Interested', 'Follow Up', 'Issue'];

const ACTION_STYLE: Record<string, { bg: string; color: string; border: string; dot: string }> = {
  '': { bg: 'rgba(255,255,255,0.01)', color: '#6F8094', border: 'rgba(255,255,255,0.03)', dot: '#6F8094' },
  'Select': { bg: 'rgba(0, 163, 255, 0.08)', color: '#00A3FF', border: 'rgba(0, 163, 255, 0.15)', dot: '#00A3FF' },
  'Messaged': { bg: 'rgba(181, 95, 230, 0.08)', color: '#B55FE6', border: 'rgba(181, 95, 230, 0.15)', dot: '#B55FE6' },
  'Connected': { bg: 'rgba(0, 229, 163, 0.08)', color: '#00E5A3', border: 'rgba(0, 229, 163, 0.15)', dot: '#00E5A3' },
  'Replied': { bg: 'rgba(0, 240, 255, 0.08)', color: '#00F0FF', border: 'rgba(0, 240, 255, 0.15)', dot: '#00F0FF' },
  'Meeting Booked': { bg: 'rgba(255, 184, 0, 0.08)', color: '#FFB800', border: 'rgba(255, 184, 0, 0.15)', dot: '#FFB800' },
  'Not Interested': { bg: 'rgba(255, 91, 132, 0.08)', color: '#FF5B84', border: 'rgba(255, 91, 132, 0.15)', dot: '#FF5B84' },
  'Follow Up': { bg: 'rgba(255, 125, 0, 0.08)', color: '#FF7D00', border: 'rgba(255, 125, 0, 0.15)', dot: '#FF7D00' },
  'Issue': { bg: 'rgba(239, 68, 68, 0.08)', color: '#EF4444', border: 'rgba(239, 68, 68, 0.15)', dot: '#EF4444' },
};

type SavingMap = Record<string, 'saving' | 'saved' | 'error'>;

export default function LeadsTable({
  leads, allLeads, searchQuery, setSearchQuery,
  filterAssignee, setFilterAssignee, filterCategory, setFilterCategory,
  filterAction, setFilterAction,
  onUpdateLead,
}: Props) {
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<keyof Lead>('company');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [saving, setSaving] = useState<SavingMap>({});
  const pageSize = 25;

  const sorted = useMemo(() => [...leads].sort((a, b) => {
    const av = a[sortField] || '', bv = b[sortField] || '';
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  }), [leads, sortField, sortDir]);

  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(sorted.length / pageSize);

  const handleSort = (f: keyof Lead) => {
    if (sortField === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(f); setSortDir('asc'); }
    setPage(1);
  };

  const handleUpdate = useCallback(async (rowIndex: number, field: 'action' | 'actioned_by' | 'assigned_to', value: string) => {
    const key = `${rowIndex}-${field}`;
    setSaving(s => ({ ...s, [key]: 'saving' }));
    try {
      await onUpdateLead(rowIndex, field, value);
      setSaving(s => ({ ...s, [key]: 'saved' }));
      setTimeout(() => setSaving(s => { const n = { ...s }; delete n[key]; return n; }), 2000);
    } catch {
      setSaving(s => ({ ...s, [key]: 'error' }));
    }
  }, [onUpdateLead]);

  const uniqueAssignees = [...new Set(allLeads.map(l => l.assigned_to).filter(Boolean))];
  const uniqueCategories = [...new Set(allLeads.map(l => l.role_category).filter(Boolean))];

  const inputBase: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.01)', 
    border: '1px solid rgba(255, 255, 255, 0.04)',
    borderRadius: 12, 
    fontSize: 13, 
    color: '#ffffff',
    outline: 'none', 
    fontFamily: "'Plus Jakarta Sans', sans-serif", 
    cursor: 'pointer',
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Cyberglass Filters Control Bar */}
      <div 
        className="glass-panel"
        style={{
          padding: '16px 24px',
          display: 'flex', 
          gap: 12, 
          alignItems: 'center', 
          flexWrap: 'wrap',
          border: '1px solid rgba(255, 255, 255, 0.03)',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 13, opacity: 0.5 }}>🔍</span>
          <input
            type="text" 
            placeholder="Search name, company, title..."
            value={searchQuery} 
            onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
            style={{ ...inputBase, width: '100%', padding: '10px 14px 10px 38px' }}
          />
        </div>

        {/* Assignees Dropdown */}
        <select 
          value={filterAssignee} 
          onChange={e => { setFilterAssignee(e.target.value); setPage(1); }}
          style={{ ...inputBase, padding: '10px 16px', minWidth: 150 }}
        >
          <option value="all" style={{ background: '#0A101C' }}>All Assignees</option>
          {uniqueAssignees.map(a => <option key={a} value={a} style={{ background: '#0A101C' }}>{a}</option>)}
        </select>

        {/* Categories Dropdown */}
        <select 
          value={filterCategory} 
          onChange={e => { setFilterCategory(e.target.value); setPage(1); }}
          style={{ ...inputBase, padding: '10px 16px', minWidth: 180 }}
        >
          <option value="all" style={{ background: '#0A101C' }}>All Categories</option>
          {uniqueCategories.map(c => <option key={c} value={c} style={{ background: '#0A101C' }}>{c}</option>)}
        </select>

        {/* Action / Issue Dropdown */}
        <select 
          value={filterAction} 
          onChange={e => { setFilterAction(e.target.value); setPage(1); }}
          style={{ ...inputBase, padding: '10px 16px', minWidth: 160 }}
        >
          <option value="all" style={{ background: '#0A101C' }}>All Actions</option>
          <option value="Pending" style={{ background: '#0A101C' }}>Pending Outreach</option>
          {ACTION_OPTIONS.filter(o => o && o !== 'Select').map(opt => (
            <option key={opt} value={opt} style={{ background: '#0A101C' }}>{opt}</option>
          ))}
        </select>

        {/* Counter Badge */}
        <div style={{ 
          marginLeft: 'auto', 
          fontSize: 12, 
          color: '#6F8094',
          background: 'rgba(255,255,255,0.01)',
          border: '1px solid rgba(255,255,255,0.03)',
          padding: '8px 14px',
          borderRadius: 10,
          fontWeight: 700,
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          Matches: <span style={{ color: '#00A3FF', fontWeight: 800 }}>{leads.length.toLocaleString()}</span>
        </div>

        {/* Reset Filter Button */}
        {(searchQuery || filterAssignee !== 'all' || filterCategory !== 'all' || filterAction !== 'all') && (
          <button 
            onClick={() => { setSearchQuery(''); setFilterAssignee('all'); setFilterCategory('all'); setFilterAction('all'); setPage(1); }}
            style={{
              padding: '10px 16px', 
              borderRadius: 10,
              cursor: 'pointer',
              background: 'rgba(255, 91, 132, 0.1)',
              color: '#FF5B84',
              fontSize: 12,
              fontWeight: 700,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              border: '1px solid rgba(255, 91, 132, 0.15)',
              transition: 'all 0.15s ease',
            }}
          >
            ✕ Reset
          </button>
        )}
      </div>

      {/* Persistence State Indications */}
      {Object.values(saving).some(v => v === 'saving') && (
        <div style={{
          padding: '10px 18px', 
          borderRadius: 12, 
          fontSize: 12, 
          fontWeight: 700,
          background: 'rgba(0, 163, 255, 0.08)', 
          border: '1px solid rgba(0, 163, 255, 0.15)',
          color: '#ffffff', 
          display: 'flex', 
          alignItems: 'center', 
          gap: 8,
          fontFamily: "'Space Grotesk', sans-serif",
        }}>
          <span style={{ animation: 'spinSlow 1.2s linear infinite', display: 'inline-block' }}>⟳</span>
          Saving edits to CSV...
        </div>
      )}

      {/* Cyberglass Table Container */}
      <div 
        className="glass-panel"
        style={{
          border: '1px solid rgba(255, 255, 255, 0.03)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                {([
                  { label: '#', field: null },
                  { label: 'Company', field: 'company' },
                  { label: 'Name / Title', field: 'name' },
                  { label: 'Category', field: 'role_category' },
                  { label: 'Region', field: 'region' },
                  { label: 'LinkedIn', field: null },
                  { label: 'Assigned To', field: 'assigned_to' },
                  { label: 'Actioned By', field: 'actioned_by' },
                  { label: 'Action ✏', field: 'action' },
                ] as { label: string; field: keyof Lead | null }[]).map(col => (
                  <th 
                    key={col.label}
                    onClick={col.field ? () => handleSort(col.field as keyof Lead) : undefined}
                    style={{
                      padding: '14px 16px', 
                      textAlign: 'left',
                      fontSize: 10, 
                      fontWeight: 800, 
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase', 
                      color: '#6F8094',
                      cursor: col.field ? 'pointer' : 'default',
                      whiteSpace: 'nowrap', 
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {col.label}
                    {col.field && <span style={{ marginLeft: 4, opacity: 0.5 }}>
                      {sortField === col.field ? (sortDir === 'asc' ? '↓' : '↑') : '↕'}
                    </span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.map((lead, i) => {
                const actionStyle = ACTION_STYLE[lead.action] || ACTION_STYLE[''];
                const rowNum = (page - 1) * pageSize + i + 1;
                const actionKey = `${lead._rowIndex}-action`;
                const acByKey = `${lead._rowIndex}-actioned_by`;
                const assKey = `${lead._rowIndex}-assigned_to`;

                return (
                  <tr 
                    key={lead._rowIndex}
                    style={{ 
                      borderBottom: '1px solid rgba(255,255,255,0.015)',
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.01)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Index */}
                    <td style={{ 
                      padding: '14px 16px', 
                      fontSize: 11, 
                      color: '#4A5D75', 
                      fontWeight: 700, 
                      fontFamily: "'Space Grotesk', sans-serif" 
                    }}>
                      {rowNum}
                    </td>

                    {/* Company */}
                    <td style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap' }}>
                      {lead.company || '—'}
                    </td>

                    {/* Name/Title */}
                    <td style={{ padding: '14px 16px', maxWidth: 240 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#ffffff', marginBottom: 2 }}>{lead.name || '—'}</div>
                      <div style={{ fontSize: 11, color: '#6F8094', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                        {lead.title}
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        display: 'inline-flex', 
                        alignItems: 'center',
                        padding: '3px 8px', 
                        borderRadius: 6, 
                        fontSize: 10, 
                        fontWeight: 700,
                        background: 'rgba(255,255,255,0.01)', 
                        color: '#E2E8F0', 
                        border: '1px solid rgba(255,255,255,0.04)',
                      }}>
                        {lead.role_category || 'Uncategorized'}
                      </span>
                    </td>

                    {/* Region */}
                    <td style={{ padding: '14px 16px', fontSize: 12, color: '#6F8094', fontWeight: 600 }}>
                      {lead.region || '—'}
                    </td>

                    {/* LinkedIn Link */}
                    <td style={{ padding: '14px 16px' }}>
                      {lead.profile ? (
                        <a 
                          href={lead.profile} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 5, 
                            fontSize: 11, 
                            color: '#00A3FF',
                            fontWeight: 700,
                            textDecoration: 'none',
                            padding: '4px 10px',
                            background: 'rgba(0, 163, 255, 0.08)',
                            border: '1px solid rgba(0, 163, 255, 0.15)',
                            borderRadius: 6,
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <svg viewBox="0 0 24 24" width={11} height={11} fill="#00A3FF">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                          </svg>
                          Profile
                        </a>
                      ) : <span style={{ fontSize: 12, color: '#333333' }}>—</span>}
                    </td>

                    {/* Assigned To - Dropdown selector */}
                    <td style={{ padding: '14px 16px', minWidth: 140 }}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <select
                          value={lead.assigned_to}
                          onChange={e => handleUpdate(lead._rowIndex, 'assigned_to', e.target.value)}
                          style={{
                            backgroundColor: 'rgba(255,255,255,0.01)', 
                            border: '1px solid rgba(255,255,255,0.04)',
                            borderRadius: 8, 
                            padding: '6px 26px 6px 10px',
                            fontSize: 12, 
                            color: '#ffffff', 
                            outline: 'none',
                            fontFamily: 'Inter, sans-serif', 
                            cursor: 'pointer',
                            appearance: 'none', 
                            width: '100%',
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%236F8094'/%3E%3C/svg%3E")`,
                            backgroundRepeat: 'no-repeat', 
                            backgroundPosition: 'right 8px center',
                            fontWeight: 600,
                          }}
                        >
                          <option value="" style={{ background: '#0A101C' }}>— Unassigned</option>
                          <option value="Eshan" style={{ background: '#0A101C' }}>Eshan</option>
                          <option value="Junaid Manzoor" style={{ background: '#0A101C' }}>Junaid Manzoor</option>
                        </select>
                        {saving[assKey] === 'saving' && <span style={{ fontSize: 12, color: '#00A3FF', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[assKey] === 'saved' && <span style={{ fontSize: 12, color: '#00E5A3', fontWeight: 800 }}>✓</span>}
                      </div>
                    </td>

                    {/* Actioned By - Input */}
                    <td style={{ padding: '14px 16px', minWidth: 120 }}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="text"
                          defaultValue={lead.actioned_by}
                          placeholder="Name init..."
                          onBlur={e => {
                            if (e.target.value !== lead.actioned_by) {
                              handleUpdate(lead._rowIndex, 'actioned_by', e.target.value);
                            }
                          }}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                          style={{
                            backgroundColor: 'rgba(255,255,255,0.01)', 
                            border: '1px solid rgba(255,255,255,0.04)',
                            borderRadius: 8, 
                            padding: '6px 10px', 
                            fontSize: 12,
                            color: '#ffffff', 
                            outline: 'none', 
                            width: 100,
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 600,
                          }}
                        />
                        {saving[acByKey] === 'saving' && <span style={{ fontSize: 12, color: '#00A3FF', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[acByKey] === 'saved' && <span style={{ fontSize: 12, color: '#00E5A3', fontWeight: 800 }}>✓</span>}
                      </div>
                    </td>

                    {/* Action status select */}
                    <td style={{ padding: '14px 16px', minWidth: 152 }}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <select
                          value={lead.action}
                          onChange={e => handleUpdate(lead._rowIndex, 'action', e.target.value)}
                          style={{
                            backgroundColor: actionStyle.bg,
                            border: `1px solid ${actionStyle.border}`,
                            borderRadius: 20, 
                            padding: '5px 24px 5px 12px',
                            fontSize: 11, 
                            fontWeight: 700, 
                            color: actionStyle.color,
                            outline: 'none', 
                            fontFamily: "'Space Grotesk', sans-serif", 
                            cursor: 'pointer',
                            appearance: 'none', 
                            width: '100%',
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='${encodeURIComponent(actionStyle.color)}'/%3E%3C/svg%3E")`,
                            backgroundRepeat: 'no-repeat', 
                            backgroundPosition: 'right 8px center',
                          }}
                        >
                          {ACTION_OPTIONS.map(opt => (
                            <option key={opt} value={opt} style={{ background: '#0A101C', color: '#ffffff' }}>
                              {opt || 'Pending'}
                            </option>
                          ))}
                        </select>
                        {saving[actionKey] === 'saving' && <span style={{ fontSize: 12, color: '#00A3FF', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[actionKey] === 'saved' && <span style={{ fontSize: 11, color: '#00E5A3', fontWeight: 800 }}>✓</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination links */}
        <div style={{
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          padding: '14px 20px', 
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}>
          <span style={{ fontSize: 12, color: '#6F8094', fontWeight: 500 }}>
            Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, sorted.length)} of{' '}
            <span style={{ color: '#ffffff', fontWeight: 700 }}>{sorted.length.toLocaleString()}</span> items
          </span>
          
          <div style={{ display: 'flex', gap: 6 }}>
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))} 
              disabled={page === 1}
              style={{
                padding: '6px 12px', 
                fontSize: 12, 
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.04)',
                background: 'transparent',
                color: page === 1 ? '#374151' : '#E2E8F0', 
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                opacity: page === 1 ? 0.4 : 1,
              }}
            >
              ← Prev
            </button>

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const n = page <= 3 ? i + 1 : page + i - 2;
              if (n < 1 || n > totalPages) return null;
              const isCurrent = page === n;
              return (
                <button 
                  key={n} 
                  onClick={() => setPage(n)}
                  style={{
                    padding: '6px 12px', 
                    fontSize: 12, 
                    borderRadius: 8, 
                    border: isCurrent ? '1px solid #00A3FF' : '1px solid rgba(255,255,255,0.04)',
                    cursor: 'pointer',
                    background: isCurrent ? 'rgba(0, 163, 255, 0.1)' : 'transparent',
                    color: isCurrent ? '#00A3FF' : '#A0AEC0', 
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {n}
                </button>
              );
            })}

            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
              disabled={page === totalPages}
              style={{
                padding: '6px 12px', 
                fontSize: 12, 
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.04)',
                background: 'transparent',
                color: page === totalPages ? '#374151' : '#E2E8F0', 
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                cursor: page === totalPages ? 'not-allowed' : 'pointer',
                opacity: page === totalPages ? 0.4 : 1,
              }}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
