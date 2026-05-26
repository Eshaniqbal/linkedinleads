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
      background: '#FCFCF9', 
      fontFamily: "'Plus Jakarta Sans', sans-serif", 
      position: 'relative',
      paddingBottom: 80 
    }}>

      {/* Glassmorphic Navbar replaced with Stark Neobrutalist Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} totalLeads={stats.totalLeads} />

      <main style={{ 
        maxWidth: 1536, 
        margin: '0 auto', 
        padding: '112px 24px 48px', 
        position: 'relative', 
        zIndex: 1 
      }}>

        {/* Neobrutalist Stark Header Panel */}
        <div 
          style={{ 
            marginBottom: 32,
            padding: '24px 32px',
            background: '#FFFFFF',
            border: '2.5px solid #000000',
            borderRadius: 0,
            boxShadow: '5px 5px 0px #000000',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ 
                width: 8, 
                height: 8, 
                borderRadius: 0, 
                background: '#00CC66',
                border: '1.5px solid #000000',
                boxShadow: '1.5px 1.5px 0px #000000',
              }} />
              <span style={{ 
                fontSize: 10, 
                fontWeight: 900, 
                letterSpacing: '0.12em', 
                color: '#000000', 
                textTransform: 'uppercase' 
              }}>
                OS MONITOR ACTIVE
              </span>
            </div>
            
            <h1 style={{
              fontSize: 32, 
              fontWeight: 900, 
              lineHeight: 1.1, 
              marginBottom: 4,
              fontFamily: "'Space Grotesk', sans-serif",
              letterSpacing: '-0.02em',
              color: '#000000',
            }}>
              Prospects Hub
            </h1>
            
            <p style={{ fontSize: 13, color: '#4A4A4A', fontWeight: 700, marginBottom: 12 }}>
              Real-time monitoring tool parsing <span style={{ color: '#000000', fontWeight: 900 }}>{stats.totalLeads.toLocaleString()}</span> leads inside <span style={{ color: '#3366FF', fontWeight: 900 }}>{stats.uniqueCompanies.toLocaleString()}</span> target company boards.
            </p>

            {/* Actioned By Leaders List */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
              <span style={{ fontSize: 9, fontWeight: 900, color: '#000000', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Outreach Operators:
              </span>
              {actionedByStats.length === 0 ? (
                <span style={{ fontSize: 11, color: '#4A4A4A', fontWeight: 700 }}>No actions logged yet</span>
              ) : (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {actionedByStats.map((user, idx) => {
                    const colors = ['#3366FF', '#9933FF', '#00CC66', '#FFD200', '#FF3366', '#FF7D00', '#EF4444'];
                    const color = colors[idx % colors.length];
                    return (
                      <div key={user.name} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: '#FFFFFF',
                        border: '2px solid #000000',
                        boxShadow: '2px 2px 0px #000000',
                        padding: '6px 12px',
                        borderRadius: 0,
                      }}>
                        <div style={{
                          width: 18,
                          height: 18,
                          background: color,
                          border: '1.5px solid #000000',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          fontWeight: 900,
                          color: '#ffffff',
                        }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#000000' }}>{user.name}</span>
                        <span style={{ 
                          fontSize: 11, 
                          fontWeight: 900, 
                          color: '#000000', 
                          background: '#FCFCF9', 
                          border: '1.5px solid #000000',
                          padding: '2px 8px',
                          borderRadius: 0,
                          boxShadow: '1px 1px 0px #000000',
                          fontFamily: "'Space Grotesk', sans-serif" 
                        }}>{user.total.toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics Caps */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{
              padding: '10px 20px',
              borderRadius: 0,
              background: '#FFFFFF',
              border: '2px solid #000000',
              boxShadow: '3px 3px 0px #000000',
              textAlign: 'center',
              minWidth: 110,
            }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#3366FF', fontFamily: "'Space Grotesk', sans-serif" }}>
                {stats.uniqueCompanies.toLocaleString()}
              </div>
              <div style={{ fontSize: 8, color: '#4A4A4A', letterSpacing: '0.08em', fontWeight: 800, marginTop: 2 }}>COMPANIES</div>
            </div>
            <div style={{
              padding: '10px 20px',
              borderRadius: 0,
              background: '#FFFFFF',
              border: '2px solid #000000',
              boxShadow: '3px 3px 0px #000000',
              textAlign: 'center',
              minWidth: 110,
            }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#00CC66', fontFamily: "'Space Grotesk', sans-serif" }}>
                {stats.actioned.toLocaleString()}
              </div>
              <div style={{ fontSize: 8, color: '#4A4A4A', letterSpacing: '0.08em', fontWeight: 800, marginTop: 2 }}>ACTIONED</div>
            </div>
          </div>
        </div>

        {/* ── OVERVIEW VIEW ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Stat Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
              <StatCard title="Total Leads" value={stats.totalLeads.toLocaleString()} icon="👥" subtitle="Target database contacts" index={0} accent="#3366FF" />
              <StatCard title="Unique Companies" value={stats.uniqueCompanies.toLocaleString()} icon="🏢" subtitle="Target organization accounts" index={1} accent="#9933FF" />
              <StatCard title="Validated URLs" value={stats.validProfiles.toLocaleString()} icon="🔗" subtitle="Active LinkedIn links mapped" index={2} accent="#00CC66" />
              <StatCard title="Total Actioned" value={stats.actioned.toLocaleString()} icon="✅" subtitle="Prospects assigned an action" index={3} accent="#FFD200" />
              <StatCard title="Connect Signals" value={stats.connectCTA.toLocaleString()} icon="🤝" subtitle="Direct outreach potential" index={4} accent="#FF3366" />
              <StatCard title="Follow Signals" value={stats.followCTA.toLocaleString()} icon="★" subtitle="Followers engagement potential" index={5} accent="#FF7D00" />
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
      </main>
    </div>
  );
}
