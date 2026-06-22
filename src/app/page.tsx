'use client';

import { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { processLeads, type Lead } from '@/lib/parseLeads';
import StatCard from '@/components/StatCard';
import CategoryChart from '@/components/CategoryChart';
import AssigneeChart from '@/components/AssigneeChart';
import ActionedByChart from '@/components/ActionedByChart';
import DiagnosticsPanel from '@/components/DiagnosticsPanel';
import CompanyChart from '@/components/CompanyChart';
import RegionChart from '@/components/RegionChart';
import LinkedInPanel from '@/components/LinkedInPanel';
import LeadsTable from '@/components/LeadsTable';
import MarketingPanel from '@/components/MarketingPanel';
import Navbar from '@/components/Navbar';
import LoadingScreen from '@/components/LoadingScreen';

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAction, setFilterAction] = useState('all');

  // Persist active tab state to handle page refreshes
  useEffect(() => {
    const savedTab = localStorage.getItem('leadsDashActiveTab');
    if (savedTab) {
      setActiveTab(savedTab);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('leadsDashActiveTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    fetch('/api/get-leads')
      .then(r => r.text())
      .then(csv => {
        const result = Papa.parse(csv, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (h: string) => h.trim(),
        });
        const data: Lead[] = (result.data as Record<string, string>[]).map(row => ({
          company: row['company'] || '',
          name: row['Name'] || '',
          title: row['Title'] || '',
          profile: row['profile'] || '',
          role_category: row['role_category'] || '',
          region: row['region'] || '',
          action: row['ACTION'] || '',
          actioned_by: row['ACTIONED BY'] || '',
          assigned_to: row['ASSIGNED TO'] || '',
        }));
        setLeads(data);
        setLoading(false);
      });
  }, []);

  const handleUpdateLead = async (rowIndex: number, field: 'action' | 'actioned_by' | 'assigned_to', value: string) => {
    setLeads(prev => {
      const next = [...prev];
      next[rowIndex] = { ...next[rowIndex], [field]: value };
      return next;
    });

    const apiField = field === 'action' ? 'ACTION'
      : field === 'actioned_by' ? 'ACTIONED BY'
      : 'ASSIGNED TO';

    try {
      await fetch('/api/update-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rowIndex, field: apiField, value }),
      });
    } catch (err) {
      console.error('Failed to update lead row:', err);
    }
  };

  const processed = useMemo(() => leads.length ? processLeads(leads) : null, [leads]);

  const filteredLeads = useMemo(() => {
    return leads.map((l, i) => ({ ...l, _rowIndex: i })).filter(l => {
      const q = searchQuery.toLowerCase();
      
      // A contact is processed if they have an active outreach status/action set.
      const isProcessed = !!(l.action && l.action.trim() !== '' && l.action !== 'Select');
      
      // In the "All Leads" view (unprocessed), hide contacts that have already been processed
      if (activeTab === 'leads' && isProcessed) {
        return false;
      }
      // In the "Processed" view, only show contacts that have been processed
      if (activeTab === 'processed' && !isProcessed) {
        return false;
      }

      const actionMatch = filterAction === 'all' 
        ? true 
        : filterAction === 'Pending' 
          ? (!l.action || l.action.trim() === '' || l.action === 'Select')
          : l.action === filterAction;
      return (!q || l.name.toLowerCase().includes(q) || l.company.toLowerCase().includes(q) || l.title.toLowerCase().includes(q))
        && (filterAssignee === 'all' || l.assigned_to === filterAssignee)
        && (filterCategory === 'all' || l.role_category === filterCategory)
        && actionMatch;
    });
  }, [leads, searchQuery, filterAssignee, filterCategory, filterAction, activeTab]);

  if (loading) return <LoadingScreen />;
  if (!processed) return null;

  const { stats, categoryBreakdown, assigneeStats, actionedByStats, topCompanies, regionData } = processed;

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-primary)', 
      fontFamily: "'Inter', sans-serif", 
      position: 'relative',
      paddingBottom: 80 
    }}>

      {/* Modern Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        totalLeads={stats.totalLeads}
        onCredentialsSaved={async () => {
          // Refresh system status after saving credentials
          try {
            const res = await fetch('/api/marketing/send', { 
              method: 'POST', 
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ checkOnly: true }) 
            });
            await res.json();
          } catch (e) {
            console.error(e);
          }
        }}
      />

      <main style={{ 
        maxWidth: 1536, 
        margin: '0 auto', 
        padding: '112px 24px 48px', 
        position: 'relative', 
        zIndex: 1 
      }}>

        {/* Professional Header Panel */}
        <div 
          style={{ 
            marginBottom: 32,
            padding: '32px',
            background: 'var(--bg-secondary)',
            border: 'var(--border-main)',
            borderRadius: 'var(--radius-2xl)',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 24,
          }}
        >
          <div style={{ flex: 1, minWidth: 300 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ 
                width: 8, 
                height: 8, 
                borderRadius: '50%', 
                background: '#ffffff',
                boxShadow: '0 0 10px #ffffff',
              }} />
              <span style={{ 
                fontSize: 11, 
                fontWeight: 600, 
                letterSpacing: '0.05em', 
                color: 'var(--text-muted)', 
                textTransform: 'uppercase' 
              }}>
                Lead Monitoring Active
              </span>
            </div>
            
            <h1 style={{
              fontSize: 36, 
              fontWeight: 800, 
              lineHeight: 1.1, 
              marginBottom: 8,
              fontFamily: "'Inter', sans-serif",
              letterSpacing: '-0.03em',
              color: '#ffffff',
            }}>
              Prospects Hub
            </h1>
            
            <p style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 20, maxWidth: 600 }}>
              Real-time monitoring tool parsing <span style={{ color: '#ffffff', fontWeight: 700 }}>{stats.totalLeads.toLocaleString()}</span> leads across <span style={{ color: '#ffffff', fontWeight: 700 }}>{stats.uniqueCompanies.toLocaleString()}</span> target organizations.
            </p>

            {/* Outreach Operators */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-dimmed)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Operators:
              </span>
              {actionedByStats.length === 0 ? (
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>No actions logged yet</span>
              ) : (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {actionedByStats.map((user, idx) => {
                    return (
                      <div key={user.name} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'var(--bg-tertiary)',
                        padding: '4px 12px 4px 6px',
                        borderRadius: 'var(--radius-md)',
                        border: 'var(--border-main)',
                      }}>
                        <div style={{
                          width: 24,
                          height: 24,
                          background: '#ffffff',
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#000000',
                        }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#ffffff' }}>{user.name}</span>
                        <span style={{ 
                          fontSize: 11, 
                          fontWeight: 700, 
                          color: 'var(--text-muted)', 
                          background: 'var(--bg-secondary)', 
                          padding: '1px 6px',
                          borderRadius: 'var(--radius-sm)',
                          border: 'var(--border-main)',
                        }}>{user.total.toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{
              padding: '16px 24px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--bg-tertiary)',
              border: 'var(--border-main)',
              textAlign: 'center',
              minWidth: 140,
              boxShadow: 'var(--shadow-sm)',
            }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em' }}>
                {stats.uniqueCompanies.toLocaleString()}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 600, marginTop: 4, textTransform: 'uppercase' }}>Companies</div>
            </div>
            <div style={{
              padding: '16px 24px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--bg-tertiary)',
              border: 'var(--border-main)',
              textAlign: 'center',
              minWidth: 140,
              boxShadow: 'var(--shadow-sm)',
            }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em' }}>
                {stats.actioned.toLocaleString()}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 600, marginTop: 4, textTransform: 'uppercase' }}>Actioned</div>
            </div>
          </div>
        </div>

        {/* ── OVERVIEW VIEW ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Stat Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
              <StatCard title="Total Leads" value={stats.totalLeads.toLocaleString()} icon="👥" subtitle="Target database contacts" index={0} accent="#ffffff" />
              <StatCard title="Unique Companies" value={stats.uniqueCompanies.toLocaleString()} icon="🏢" subtitle="Target organization accounts" index={1} accent="#ffffff" />
              <StatCard title="Validated URLs" value={stats.validProfiles.toLocaleString()} icon="🔗" subtitle="Active LinkedIn links mapped" index={2} accent="#ffffff" />
              <StatCard title="Total Actioned" value={stats.actioned.toLocaleString()} icon="✅" subtitle="Prospects assigned an action" index={3} accent="#ffffff" />
              <StatCard title="Connect Signals" value={stats.connectCTA.toLocaleString()} icon="🤝" subtitle="Direct outreach potential" index={4} accent="#ffffff" />
              <StatCard title="Follow Signals" value={stats.followCTA.toLocaleString()} icon="★" subtitle="Followers engagement potential" index={5} accent="#ffffff" />
            </div>

            {/* Charts Row 1: Demographics & Ownership */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 24 }}>
              <CategoryChart data={categoryBreakdown} />
              <AssigneeChart data={assigneeStats} />
            </div>

            {/* Charts Row 2: Outreach Execution & Diagnostics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 24 }}>
              <ActionedByChart data={actionedByStats} />
              <DiagnosticsPanel 
                missingProfile={stats.missingProfile} 
                notInterested={stats.notInterested} 
                noAssignee={stats.noAssignee} 
                pendingOutreach={stats.pendingOutreach}
                totalLeads={stats.totalLeads}
              />
            </div>

            {/* Charts Row 3: Company Splits & Regions */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, alignItems: 'start', flexWrap: 'wrap' }}>
              <CompanyChart data={topCompanies} />
              <RegionChart data={regionData} />
            </div>

            {/* LinkedIn Analysis Panel */}
            <LinkedInPanel
              connectCTA={stats.connectCTA}
              followCTA={stats.followCTA}
              otherCTA={stats.otherCTA}
              validProfiles={stats.validProfiles}
              totalLeads={stats.totalLeads}
              assigneeStats={assigneeStats}
            />
          </div>
        )}

        {/* ── LEADS VIEW ── */}
        {(activeTab === 'leads' || activeTab === 'processed') && (
          <LeadsTable
            leads={filteredLeads as (Lead & { _rowIndex: number })[]}
            allLeads={leads}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterAssignee={filterAssignee}
            setFilterAssignee={setFilterAssignee}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            filterAction={filterAction}
            setFilterAction={setFilterAction}
            assigneeStats={assigneeStats}
            categoryBreakdown={categoryBreakdown}
            onUpdateLead={handleUpdateLead}
          />
        )}

        {/* ── ANALYTICS VIEW ── */}
        {activeTab === 'analytics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 24 }}>
              <CategoryChart data={categoryBreakdown} />
              <RegionChart data={regionData} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 24 }}>
              <ActionedByChart data={actionedByStats} />
              <DiagnosticsPanel 
                missingProfile={stats.missingProfile} 
                notInterested={stats.notInterested} 
                noAssignee={stats.noAssignee} 
                pendingOutreach={stats.pendingOutreach}
                totalLeads={stats.totalLeads}
              />
            </div>

            <AssigneeChart data={assigneeStats} showDetails />
            <CompanyChart data={topCompanies} showAll />
          </div>
        )}

        {/* ── MARKETING VIEW ── */}
        {activeTab === 'marketing' && (
          <MarketingPanel />
        )}
      </main>
    </div>
  );
}
