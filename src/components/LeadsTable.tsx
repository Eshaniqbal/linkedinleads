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
  '': { bg: '#FFFFFF', color: '#000000', border: '#000000', dot: '#000000' },
  'Select': { bg: '#FFFFFF', color: '#3366FF', border: '#000000', dot: '#3366FF' },
  'Messaged': { bg: '#9933FF', color: '#FFFFFF', border: '#000000', dot: '#FFFFFF' },
  'Connected': { bg: '#00CC66', color: '#FFFFFF', border: '#000000', dot: '#FFFFFF' },
  'Replied': { bg: '#3366FF', color: '#FFFFFF', border: '#000000', dot: '#FFFFFF' },
  'Meeting Booked': { bg: '#FFD200', color: '#000000', border: '#000000', dot: '#000000' },
  'Not Interested': { bg: '#FF3366', color: '#FFFFFF', border: '#000000', dot: '#FFFFFF' },
  'Follow Up': { bg: '#FF7D00', color: '#FFFFFF', border: '#000000', dot: '#FFFFFF' },
  'Issue': { bg: '#EF4444', color: '#FFFFFF', border: '#000000', dot: '#FFFFFF' },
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
    background: '#FFFFFF', 
    border: '2.5px solid #000000',
    borderRadius: 0, 
    fontSize: 13, 
    color: '#000000',
    outline: 'none', 
    fontFamily: "'Plus Jakarta Sans', sans-serif", 
    cursor: 'pointer',
    boxShadow: '2.5px 2.5px 0px #000000',
    fontWeight: 800,
    transition: 'transform 0.1s ease, box-shadow 0.1s ease',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Stark Filters Control Bar */}
      <div 
        style={{
          padding: '16px 24px',
          background: '#FFFFFF',
          border: '2.5px solid #000000',
          borderRadius: 0,
          boxShadow: '5px 5px 0px #000000',
          display: 'flex', 
          gap: 12, 
          alignItems: 'center', 
          flexWrap: 'wrap',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 13, opacity: 0.8 }}>🔍</span>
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
          color: '#000000',
          background: '#FCFCF9',
          border: '2.5px solid #000000',
          padding: '8px 14px',
          borderRadius: 0,
          fontWeight: 900,
          fontFamily: "'Space Grotesk', sans-serif",
          boxShadow: '2.5px 2.5px 0px #000000'
        }}>
          Matches: <span style={{ color: '#3366FF', fontWeight: 900 }}>{leads.length.toLocaleString()}</span>
        </div>

        {/* Reset Filter Button */}
        {(searchQuery || filterAssignee !== 'all' || filterCategory !== 'all' || filterAction !== 'all') && (
          <button 
            onClick={() => { setSearchQuery(''); setFilterAssignee('all'); setFilterCategory('all'); setFilterAction('all'); setPage(1); }}
            style={{
              padding: '10px 16px', 
              borderRadius: 0,
              cursor: 'pointer',
              background: '#FF3366',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 900,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              border: '2.5px solid #000000',
              boxShadow: '2.5px 2.5px 0px #000000',
              transition: 'transform 0.1s ease, box-shadow 0.1s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translate(-1px, -1px)';
              e.currentTarget.style.boxShadow = '3.5px 3.5px 0px #000000';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translate(0, 0)';
              e.currentTarget.style.boxShadow = '2.5px 2.5px 0px #000000';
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
          borderRadius: 0, 
          fontSize: 12, 
          fontWeight: 900,
          background: '#FFD200', 
          border: '2.5px solid #000000',
          boxShadow: '2.5px 2.5px 0px #000000',
          color: '#000000', 
          display: 'flex', 
          alignItems: 'center', 
          gap: 8,
          fontFamily: "'Space Grotesk', sans-serif",
        }}>
          <span style={{ animation: 'spinSlow 1.2s linear infinite', display: 'inline-block' }}>⟳</span>
          Saving edits to CSV...
        </div>
      )}

      {/* Stark Table Container */}
      <div 
        style={{
          background: '#FFFFFF',
          border: '2.5px solid #000000',
          borderRadius: 0,
          boxShadow: '5px 5px 0px #000000',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#FCFCF9', borderBottom: '2.5px solid #000000' }}>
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
                      fontWeight: 900, 
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase', 
                      color: '#000000',
                      cursor: col.field ? 'pointer' : 'default',
                      whiteSpace: 'nowrap', 
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {col.label}
                    {col.field && <span style={{ marginLeft: 4, opacity: 0.8 }}>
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
                      borderBottom: '1.5px solid #000000',
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FCFCF9'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Index */}
                    <td style={{ 
                      padding: '14px 16px', 
                      fontSize: 11, 
                      color: '#000000', 
                      fontWeight: 900, 
                      fontFamily: "'Space Grotesk', sans-serif" 
                    }}>
                      {rowNum}
                    </td>

                    {/* Company */}
                    <td style={{ padding: '14px 16px', fontSize: 12, fontWeight: 900, color: '#000000', whiteSpace: 'nowrap' }}>
                      {lead.company || '—'}
                    </td>

                    {/* Name/Title */}
                    <td style={{ padding: '14px 16px', maxWidth: 240 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#000000', marginBottom: 2 }}>{lead.name || '—'}</div>
                      <div style={{ fontSize: 11, color: '#4A4A4A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 700 }}>
                        {lead.title}
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        display: 'inline-flex', 
                        alignItems: 'center',
                        padding: '3px 8px', 
                        borderRadius: 0, 
                        fontSize: 10, 
                        fontWeight: 800,
                        background: '#FFFFFF', 
                        color: '#000000', 
                        border: '1.5px solid #000000',
                        boxShadow: '1.5px 1.5px 0px #000000'
                      }}>
                        {lead.role_category || 'Uncategorized'}
                      </span>
                    </td>

                    {/* Region */}
                    <td style={{ padding: '14px 16px', fontSize: 12, color: '#000000', fontWeight: 800 }}>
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
                            fontWeight: 900,
                            textDecoration: 'none',
                            padding: '4px 10px',
                            background: '#3366FF',
                            color: '#FFFFFF',
                            border: '1.5px solid #000000',
                            borderRadius: 0,
                            boxShadow: '1.5px 1.5px 0px #000000',
                            transition: 'transform 0.1s ease',
                          }}
                        >
                          <svg viewBox="0 0 24 24" width={11} height={11} fill="#FFFFFF">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                          </svg>
                          Profile
                        </a>
                      ) : <span style={{ fontSize: 12, color: '#7E7E7E' }}>—</span>}
                    </td>

                    {/* Assigned To - Dropdown selector */}
                    <td style={{ padding: '14px 16px', minWidth: 140 }}>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <select
                          value={lead.assigned_to}
                          onChange={e => handleUpdate(lead._rowIndex, 'assigned_to', e.target.value)}
                          style={{
                            backgroundColor: '#FFFFFF', 
                            border: '1.5px solid #000000',
                            borderRadius: 0, 
                            padding: '6px 26px 6px 10px',
                            fontSize: 12, 
                            color: '#000000', 
                            outline: 'none',
                            fontFamily: 'Inter, sans-serif', 
                            cursor: 'pointer',
                            appearance: 'none', 
                            width: '100%',
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%23000000'/%3E%3C/svg%3E")`,
                            backgroundRepeat: 'no-repeat', 
                            backgroundPosition: 'right 8px center',
                            fontWeight: 800,
                            boxShadow: '1.5px 1.5px 0px #000000',
                          }}
                        >
                          <option value="">— Unassigned</option>
                          <option value="Eshan">Eshan</option>
                          <option value="Junaid Manzoor">Junaid Manzoor</option>
                        </select>
                        {saving[assKey] === 'saving' && <span style={{ fontSize: 12, color: '#3366FF', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[assKey] === 'saved' && <span style={{ fontSize: 12, color: '#00CC66', fontWeight: 900 }}>✓</span>}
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
                            backgroundColor: '#FFFFFF', 
                            border: '1.5px solid #000000',
                            borderRadius: 0, 
                            padding: '6px 10px', 
                            fontSize: 12,
                            color: '#000000', 
                            outline: 'none', 
                            width: 100,
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 800,
                            boxShadow: '1.5px 1.5px 0px #000000',
                          }}
                        />
                        {saving[acByKey] === 'saving' && <span style={{ fontSize: 12, color: '#3366FF', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[acByKey] === 'saved' && <span style={{ fontSize: 12, color: '#00CC66', fontWeight: 900 }}>✓</span>}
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
                            border: `2px solid ${actionStyle.border}`,
                            borderRadius: 0, 
                            padding: '5px 24px 5px 12px',
                            fontSize: 11, 
                            fontWeight: 900, 
                            color: actionStyle.color,
                            outline: 'none', 
                            fontFamily: "'Space Grotesk', sans-serif", 
                            cursor: 'pointer',
                            appearance: 'none', 
                            width: '100%',
                            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='${encodeURIComponent(actionStyle.color)}'/%3E%3C/svg%3E")`,
                            backgroundRepeat: 'no-repeat', 
                            backgroundPosition: 'right 8px center',
                            boxShadow: '1.5px 1.5px 0px #000000',
                          }}
                        >
                          {ACTION_OPTIONS.map(opt => (
                            <option key={opt} value={opt} style={{ background: '#FFFFFF', color: '#000000' }}>
                              {opt || 'Pending'}
                            </option>
                          ))}
                        </select>
                        {saving[actionKey] === 'saving' && <span style={{ fontSize: 12, color: '#3366FF', animation: 'spinSlow 1.5s linear infinite' }}>⟳</span>}
                        {saving[actionKey] === 'saved' && <span style={{ fontSize: 11, color: '#00CC66', fontWeight: 900 }}>✓</span>}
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
          borderTop: '2.5px solid #000000',
        }}>
          <span style={{ fontSize: 12, color: '#000000', fontWeight: 800 }}>
            Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, sorted.length)} of{' '}
            <span style={{ color: '#000000', fontWeight: 900 }}>{sorted.length.toLocaleString()}</span> items
          </span>
          
          <div style={{ display: 'flex', gap: 6 }}>
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))} 
              disabled={page === 1}
              style={{
                padding: '6px 12px', 
                fontSize: 12, 
                borderRadius: 0,
                border: '2px solid #000000',
                background: '#FFFFFF',
                color: '#000000', 
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                opacity: page === 1 ? 0.4 : 1,
                boxShadow: page === 1 ? 'none' : '1.5px 1.5px 0px #000000',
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
                    borderRadius: 0, 
                    border: '2px solid #000000',
                    cursor: 'pointer',
                    background: isCurrent ? '#FFD200' : '#FFFFFF',
                    color: '#000000', 
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 900,
                    boxShadow: '1.5px 1.5px 0px #000000',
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
                borderRadius: 0,
                border: '2px solid #000000',
                background: '#FFFFFF',
                color: '#000000', 
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                cursor: page === totalPages ? 'not-allowed' : 'pointer',
                opacity: page === totalPages ? 0.4 : 1,
                boxShadow: page === totalPages ? 'none' : '1.5px 1.5px 0px #000000',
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
