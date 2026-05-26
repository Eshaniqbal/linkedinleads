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
    fetch('/leads.csv')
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
  }, [leads, searchQuery, filterAssignee, filterCategory, filterAction]);

  if (loading) return <LoadingScreen />;
  if (!processed) return null;

  const { stats, categoryBreakdown, assigneeStats, actionedByStats, topCompanies, regionData } = processed;

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#06080E', 
      fontFamily: "'Plus Jakarta Sans', sans-serif", 
      position: 'relative',
      paddingBottom: 80 
    }}>

      {/* Cyberpunk Neon ambient glows */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
        <div style={{ 
          position: 'absolute', 
          top: '-15%', 
          left: '15%', 
          width: 700, 
          height: 700, 
          borderRadius: '50%', 
          background: 'radial-gradient(circle, rgba(0, 163, 255, 0.04) 0%, transparent 70%)',
          filter: 'blur(30px)'
        }} />
        <div style={{ 
          position: 'absolute', 
          bottom: '5%', 
          right: '5%', 
          width: 600, 
          height: 600, 
          borderRadius: '50%', 
          background: 'radial-gradient(circle, rgba(181, 95, 230, 0.03) 0%, transparent 70%)',
          filter: 'blur(30px)'
        }} />
        <div style={{ 
          position: 'absolute', 
          top: '40%', 
          left: '50%', 
          width: 500, 
          height: 500, 
          borderRadius: '50%', 
          background: 'radial-gradient(circle, rgba(0, 229, 163, 0.02) 0%, transparent 70%)',
          filter: 'blur(30px)'
        }} />
      </div>

      {/* Glassmorphic Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} totalLeads={stats.totalLeads} />

      <main style={{ 
        maxWidth: 1536, 
        margin: '0 auto', 
        padding: '112px 24px 48px', 
        position: 'relative', 
        zIndex: 1 
      }}>

        {/* Dynamic Header Panel */}
        <div 
          className="glass-panel"
          style={{ 
            marginBottom: 32,
            padding: '24px 32px',
            borderRadius: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
            border: '1px solid rgba(255, 255, 255, 0.03)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ 
                width: 8, 
                height: 8, 
                borderRadius: '50%', 
                background: '#00E5A3',
                boxShadow: '0 0 10px #00E5A3',
              }} />
              <span style={{ 
                fontSize: 10, 
                fontWeight: 800, 
                letterSpacing: '0.15em', 
                color: '#6F8094', 
                textTransform: 'uppercase' 
              }}>
                OS MONITOR ACTIVE
              </span>
            </div>
            
            <h1 style={{
              fontSize: 32, 
              fontWeight: 800, 
              lineHeight: 1.1, 
              marginBottom: 4,
              fontFamily: "'Space Grotesk', sans-serif",
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #00A3FF, #B55FE6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Prospects Hub
            </h1>
            
            <p style={{ fontSize: 13, color: '#A0AEC0', fontWeight: 500, marginBottom: 12 }}>
              Real-time monitoring tool parsing <span style={{ color: '#ffffff', fontWeight: 700 }}>{stats.totalLeads.toLocaleString()}</span> leads inside <span style={{ color: '#00A3FF', fontWeight: 700 }}>{stats.uniqueCompanies.toLocaleString()}</span> target company boards.
            </p>

            {/* Actioned By Leaders List */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: '#6F8094', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                Outreach Operators:
              </span>
              {actionedByStats.length === 0 ? (
                <span style={{ fontSize: 11, color: '#4A5D75', fontWeight: 600 }}>No actions logged yet</span>
              ) : (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {actionedByStats.map((user, idx) => {
                    const colors = ['#00A3FF', '#B55FE6', '#00E5A3', '#FFB800', '#FF5B84', '#00F0FF', '#EF4444'];
                    const color = colors[idx % colors.length];
                    return (
                      <div key={user.name} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.04)',
                        padding: '6px 12px',
                        borderRadius: 10,
                      }}>
                        <div style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          fontWeight: 800,
                          color: '#ffffff',
                        }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#ffffff' }}>{user.name}</span>
                        <span style={{ 
                          fontSize: 11, 
                          fontWeight: 800, 
                          color: color, 
                          background: `${color}15`, 
                          padding: '2px 8px',
                          borderRadius: 6,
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
              borderRadius: 12,
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255,255,255,0.04)',
              textAlign: 'center',
              minWidth: 110,
            }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#00A3FF', fontFamily: "'Space Grotesk', sans-serif" }}>
                {stats.uniqueCompanies.toLocaleString()}
              </div>
              <div style={{ fontSize: 8, color: '#6F8094', letterSpacing: '0.08em', fontWeight: 800, marginTop: 2 }}>COMPANIES</div>
            </div>
            <div style={{
              padding: '10px 20px',
              borderRadius: 12,
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255,255,255,0.04)',
              textAlign: 'center',
              minWidth: 110,
            }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#00E5A3', fontFamily: "'Space Grotesk', sans-serif" }}>
                {stats.actioned.toLocaleString()}
              </div>
              <div style={{ fontSize: 8, color: '#6F8094', letterSpacing: '0.08em', fontWeight: 800, marginTop: 2 }}>ACTIONED</div>
            </div>
          </div>
        </div>

        {/* ── OVERVIEW VIEW ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Stat Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
              <StatCard title="Total Leads" value={stats.totalLeads.toLocaleString()} icon="👥" subtitle="Target database contacts" index={0} accent="#00A3FF" />
              <StatCard title="Unique Companies" value={stats.uniqueCompanies.toLocaleString()} icon="🏢" subtitle="Target organization accounts" index={1} accent="#B55FE6" />
              <StatCard title="Validated URLs" value={stats.validProfiles.toLocaleString()} icon="🔗" subtitle="Active LinkedIn links mapped" index={2} accent="#00E5A3" />
              <StatCard title="Total Actioned" value={stats.actioned.toLocaleString()} icon="✅" subtitle="Prospects assigned an action" index={3} accent="#FFB800" />
              <StatCard title="Connect Signals" value={stats.connectCTA.toLocaleString()} icon="🤝" subtitle="Direct outreach potential" index={4} accent="#FF5B84" />
              <StatCard title="Follow Signals" value={stats.followCTA.toLocaleString()} icon="★" subtitle="Followers engagement potential" index={5} accent="#00F0FF" />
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
        {activeTab === 'leads' && (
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
