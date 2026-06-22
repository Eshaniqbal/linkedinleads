'use client';

import { useState, useMemo, useCallback } from 'react';
import type { Lead, CategoryBreakdown, AssigneeStats } from '@/lib/parseLeads';
import LeadSidePanel from './LeadSidePanel';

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

const ACTION_OPTIONS = ['', 'Select', 'Messaged', 'Connected', 'Replied', 'Meeting Booked', 'Not Interested', 'Follow Up', 'Issue', 'LinkedIn Premium Needed'];

const ACTION_STYLE: Record<string, { bg: string; color: string; border: string; dot: string }> = {
  '': { bg: 'transparent', color: 'var(--text-main)', border: 'var(--border-main)', dot: 'var(--text-dimmed)' },
  'Select': { bg: 'transparent', color: 'var(--color-accent-blue)', border: 'var(--color-accent-blue)', dot: 'var(--color-accent-blue)' },
  'Messaged': { bg: 'rgba(124, 58, 237, 0.1)', color: 'var(--color-accent-purple)', border: 'rgba(124, 58, 237, 0.2)', dot: 'var(--color-accent-purple)' },
  'Connected': { bg: 'rgba(5, 150, 105, 0.1)', color: 'var(--color-accent-mint)', border: 'rgba(5, 150, 105, 0.2)', dot: 'var(--color-accent-mint)' },
  'Replied': { bg: 'rgba(37, 99, 235, 0.1)', color: 'var(--color-accent-blue)', border: 'rgba(37, 99, 235, 0.2)', dot: 'var(--color-accent-blue)' },
  'Meeting Booked': { bg: 'rgba(217, 119, 6, 0.1)', color: 'var(--color-accent-amber)', border: 'rgba(217, 119, 6, 0.2)', dot: 'var(--color-accent-amber)' },
  'Not Interested': { bg: 'rgba(225, 29, 72, 0.1)', color: 'var(--color-accent-rose)', border: 'rgba(225, 29, 72, 0.2)', dot: 'var(--color-accent-rose)' },
  'Follow Up': { bg: 'rgba(234, 88, 12, 0.1)', color: 'var(--color-accent-orange)', border: 'rgba(234, 88, 12, 0.2)', dot: 'var(--color-accent-orange)' },
  'Issue': { bg: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: 'rgba(239, 68, 68, 0.2)', dot: '#EF4444' },
  'LinkedIn Premium Needed': { bg: 'rgba(107, 114, 128, 0.1)', color: '#6B7280', border: 'rgba(107, 114, 128, 0.2)', dot: '#6B7280' },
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
  const [selectedLead, setSelectedLead] = useState<(Lead & { _rowIndex: number }) | null>(null);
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
    background: 'var(--bg-secondary)', 
    border: 'var(--border-main)',
    borderRadius: 'var(--radius-md)', 
    fontSize: 13, 
    color: 'var(--text-main)',
    outline: 'none', 
    fontFamily: "'Inter', sans-serif", 
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'all 0.2s ease',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Modern Filters Control Bar */}
      <div 
        style={{
          padding: '16px 24px',
          background: 'var(--bg-secondary)',
          border: 'var(--border-main)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex', 
          gap: 12, 
          alignItems: 'center', 
          flexWrap: 'wrap',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 13, opacity: 0.6 }}>🔍</span>
          <input
            type="text" 
            placeholder="Search name, company, title..."
            value={searchQuery} 
            onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
            style={{ ...inputBase, width: '100%', padding: '10px 14px 10px 38px' }}
            onFocus={e => { e.currentTarget.style.borderColor = 'var(--color-accent-blue)'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(37, 99, 235, 0.1)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = 'var(--border-main)'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>

        {/* Assignees Dropdown */}
        <select 
          value={filterAssignee} 
          onChange={e => { setFilterAssignee(e.target.value); setPage(1); }}
          style={{ ...inputBase, padding: '10px 16px', minWidth: 150 }}
        >
          <option value="all">All Assignees</option>
          {uniqueAssignees.map(a => <option key={a} value={a}>{a}</option>)}
        </select>

        {/* Categories Dropdown */}
        <select 
          value={filterCategory} 
          onChange={e => { setFilterCategory(e.target.value); setPage(1); }}
          style={{ ...inputBase, padding: '10px 16px', minWidth: 180 }}
        >
          <option value="all">All Categories</option>
          {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Action / Issue Dropdown */}
        <select 
          value={filterAction} 
          onChange={e => { setFilterAction(e.target.value); setPage(1); }}
          style={{ ...inputBase, padding: '10px 16px', minWidth: 160 }}
        >
          <option value="all">All Actions</option>
          <option value="Pending">Pending Outreach</option>
          {ACTION_OPTIONS.filter(o => o && o !== 'Select').map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>

        {/* Counter Badge */}
        <div style={{ 
          marginLeft: 'auto', 
          fontSize: 12, 
          color: 'var(--text-muted)',
          background: 'var(--bg-tertiary)',
          padding: '8px 14px',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
          fontFamily: "'Inter', sans-serif",
        }}>
          Matches: <span style={{ color: 'var(--color-accent-blue)', fontWeight: 700 }}>{leads.length.toLocaleString()}</span>
        </div>

        {/* Reset Filter Button */}
        {(searchQuery || filterAssignee !== 'all' || filterCategory !== 'all' || filterAction !== 'all') && (
          <button 
            onClick={() => { setSearchQuery(''); setFilterAssignee('all'); setFilterCategory('all'); setFilterAction('all'); setPage(1); }}
            style={{
              padding: '10px 16px', 
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: 'var(--color-accent-rose)',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'Inter', sans-serif",
              border: 'none',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.opacity = '1';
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
          borderRadius: 'var(--radius-md)', 
          fontSize: 12, 
          fontWeight: 600,
          background: 'rgba(217, 119, 6, 0.1)', 
          color: 'var(--color-accent-amber)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: 8,
          fontFamily: "'Inter', sans-serif",
          border: '1px solid rgba(217, 119, 6, 0.2)',
        }}>
          <span style={{ animation: 'spinSlow 1.2s linear infinite', display: 'inline-block' }}>⟳</span>
          Saving edits to CSV...
        </div>
      )}

      {/* Modern Table Container */}
      <div 
        style={{
          background: 'var(--bg-secondary)',
          border: 'var(--border-main)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden'
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-tertiary)', borderBottom: 'var(--border-main)' }}>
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
                      padding: '12px 16px', 
                      textAlign: 'left',
                      fontSize: 11, 
                      fontWeight: 600, 
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase', 
                      color: 'var(--text-muted)',
                      cursor: col.field ? 'pointer' : 'default',
                      whiteSpace: 'nowrap', 
                      fontFamily: "'Inter', sans-serif",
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
                    onClick={() => setSelectedLead(lead)}
                    style={{ 
                      borderBottom: 'var(--border-main)',
                      transition: 'background 0.2s ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Index */}
                    <td style={{ 
                      padding: '12px 16px', 
                      fontSize: 12, 
                      color: 'var(--text-dimmed)', 
                      fontWeight: 500, 
                      fontFamily: "'Inter', sans-serif" 
                    }}>
                      {rowNum}
                    </td>

                    {/* Company */}
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                      {lead.company || '—'}
                    </td>

                    {/* Name/Title */}
                    <td style={{ padding: '12px 16px', maxWidth: 240 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-main)', marginBottom: 2 }}>{lead.name || '—'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 400 }}>
                        {lead.title}
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        display: 'inline-flex', 
                        alignItems: 'center',
                        padding: '2px 8px', 
                        borderRadius: 'var(--radius-sm)', 
                        fontSize: 11, 
                        fontWeight: 500,
                        background: 'var(--bg-tertiary)', 
                        color: 'var(--text-muted)', 
                        border: 'var(--border-main)',
                      }}>
                        {lead.role_category || 'Uncategorized'}
                      </span>
                    </td>

                    {/* Region */}
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                      {lead.region || '—'}
                    </td>

                    {/* LinkedIn Link */}
                    <td style={{ padding: '12px 16px' }} onClick={e => e.stopPropagation()}>
                      {lead.profile ? (
                        <a 
                          href={lead.profile} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 6, 
                            fontSize: 12, 
                            fontWeight: 600,
                            textDecoration: 'none',
                            padding: '4px 10px',
                            background: 'var(--color-accent-blue)',
                            color: '#FFFFFF',
                            borderRadius: 'var(--radius-md)',
                            transition: 'all 0.2s ease',
                          }}
                          onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                        >
                          <svg viewBox="0 0 24 24" width={12} height={12} fill="#FFFFFF">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                          </svg>
                          Profile
                        </a>
                      ) : <span style={{ fontSize: 12, color: 'var(--text-dimmed)' }}>—</span>}
                    </td>

                    {/* Assigned To - Dropdown selector */}
                    <td style={{ padding: '12px 16px', minWidth: 140 }} onClick={e => e.stopPropagation()}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <select
                          value={lead.assigned_to}
                          onChange={e => handleUpdate(lead._rowIndex, 'assigned_to', e.target.value)}
                          style={{
                            backgroundColor: 'var(--bg-secondary)', 
                            border: 'var(--border-main)',
                            borderRadius: 'var(--radius-md)', 
                            padding: '6px 26px 6px 10px',
                            fontSize: 12, 
                            color: 'var(--text-main)', 
                            outline: 'none',
                            fontFamily: "'Inter', sans-serif", 
                            cursor: 'pointer',
                            appearance: 'none', 
                            width: '100%',
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%2394A3B8'/%3E%3C/svg%3E")`,
                            backgroundRepeat: 'no-repeat', 
                            backgroundPosition: 'right 8px center',
                            fontWeight: 500,
                          }}
                        >
                          <option value="">— Unassigned</option>
                          <option value="Eshan">Eshan</option>
                          <option value="Junaid Manzoor">Junaid Manzoor</option>
                        </select>
                        {saving[assKey] === 'saving' && <span style={{ fontSize: 12, color: 'var(--color-accent-blue)', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[assKey] === 'saved' && <span style={{ fontSize: 12, color: 'var(--color-accent-mint)', fontWeight: 700 }}>✓</span>}
                      </div>
                    </td>

                    {/* Actioned By - Input */}
                    <td style={{ padding: '12px 16px', minWidth: 120 }} onClick={e => e.stopPropagation()}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="text"
                          defaultValue={lead.actioned_by}
                          placeholder="Name..."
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
                            backgroundColor: 'var(--bg-secondary)', 
                            border: 'var(--border-main)',
                            borderRadius: 'var(--radius-md)', 
                            padding: '6px 10px', 
                            fontSize: 12,
                            color: 'var(--text-main)', 
                            outline: 'none', 
                            width: 100,
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 500,
                          }}
                        />
                        {saving[acByKey] === 'saving' && <span style={{ fontSize: 12, color: 'var(--color-accent-blue)', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[acByKey] === 'saved' && <span style={{ fontSize: 12, color: 'var(--color-accent-mint)', fontWeight: 700 }}>✓</span>}
                      </div>
                    </td>

                    {/* Action status select */}
                    <td style={{ padding: '12px 16px', minWidth: 152 }} onClick={e => e.stopPropagation()}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <select
                          value={lead.action}
                          onChange={e => handleUpdate(lead._rowIndex, 'action', e.target.value)}
                          style={{
                            backgroundColor: actionStyle.bg,
                            border: `1px solid ${actionStyle.border}`,
                            borderRadius: 'var(--radius-md)', 
                            padding: '5px 24px 5px 12px',
                            fontSize: 11, 
                            fontWeight: 600, 
                            color: actionStyle.color,
                            outline: 'none', 
                            fontFamily: "'Inter', sans-serif", 
                            cursor: 'pointer',
                            appearance: 'none', 
                            width: '100%',
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='${encodeURIComponent(actionStyle.color)}'/%3E%3C/svg%3E")`,
                            backgroundRepeat: 'no-repeat', 
                            backgroundPosition: 'right 8px center',
                          }}
                        >
                          {ACTION_OPTIONS.map(opt => (
                            <option key={opt} value={opt} style={{ background: '#FFFFFF', color: '#000000' }}>
                              {opt || 'Pending'}
                            </option>
                          ))}
                        </select>
                        {saving[actionKey] === 'saving' && <span style={{ fontSize: 12, color: 'var(--color-accent-blue)', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[actionKey] === 'saved' && <span style={{ fontSize: 11, color: 'var(--color-accent-mint)', fontWeight: 700 }}>✓</span>}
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
          borderTop: 'var(--border-main)',
          background: 'var(--bg-tertiary)',
        }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>
            Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, sorted.length)} of{' '}
            <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{sorted.length.toLocaleString()}</span> items
          </span>
          
          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))} 
              disabled={page === 1}
              style={{
                padding: '6px 14px', 
                fontSize: 13, 
                borderRadius: 'var(--radius-md)',
                border: 'var(--border-main)',
                background: page === 1 ? 'transparent' : 'var(--bg-secondary)',
                color: page === 1 ? 'var(--text-dimmed)' : 'var(--text-main)',
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                transition: 'all 0.2s ease',
              }}
            >
              Previous
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 8, paddingRight: 8 }}>
               <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page</span>
               <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)' }}>{page}</span>
               <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>of {totalPages}</span>
             </div>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
              disabled={page === totalPages}
              style={{
                padding: '6px 14px', 
                fontSize: 13, 
                borderRadius: 'var(--radius-md)',
                border: 'var(--border-main)',
                background: page === totalPages ? 'transparent' : 'var(--bg-secondary)',
                color: page === totalPages ? 'var(--text-dimmed)' : 'var(--text-main)',
                cursor: page === totalPages ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                transition: 'all 0.2s ease',
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <LeadSidePanel 
        lead={selectedLead} 
        onClose={() => setSelectedLead(null)} 
        onUpdate={handleUpdate} 
      />
    </div>
  );
}
