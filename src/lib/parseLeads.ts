export interface Lead {
  company: string;
  name: string;
  title: string;
  profile: string;
  role_category: string;
  region: string;
  action: string;
  actioned_by: string;
  assigned_to: string;
}

export interface DashboardStats {
  totalLeads: number;
  actioned: number;
  notActioned: number;
  uniqueCompanies: number;
  validProfiles: number;
  connectCTA: number;
  followCTA: number;
  otherCTA: number;
  missingProfile: number;
  notInterested: number;
  noAssignee: number;
  pendingOutreach: number;
}

export interface CategoryBreakdown {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface AssigneeStats {
  name: string;
  total: number;
  compliance: number;
  executive: number;
  engineering: number;
  sales: number;
  research: number;
  uncategorized: number;
}

export interface ActionedByStats {
  name: string;
  total: number;
  messaged: number;
  connected: number;
  replied: number;
  meetingBooked: number;
  notInterested: number;
  followUp: number;
}

export interface CompanyData {
  company: string;
  count: number;
}

export interface RegionData {
  region: string;
  count: number;
  percentage: number;
}

export interface ActionData {
  action: string;
  count: number;
  color: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Compliance, Risk & Legal': '#00A3FF',
  'Executive Leadership & Founders': '#B55FE6',
  'Engineering & Technology': '#00E5A3',
  'Sales & Marketing': '#FFB800',
  'Data & Research': '#FF5B84',
  'Uncategorized': '#64748B',
  '': '#374151',
};

export function processLeads(data: Lead[]): {
  stats: DashboardStats;
  categoryBreakdown: CategoryBreakdown[];
  assigneeStats: AssigneeStats[];
  actionedByStats: ActionedByStats[];
  topCompanies: CompanyData[];
  regionData: RegionData[];
  actionData: ActionData[];
  leads: Lead[];
} {
  const total = data.length;

  // Stats
  const actioned = data.filter(r => r.action && r.action.trim() !== '' && r.action !== 'Select').length;
  const uniqueCompanies = new Set(data.map(r => r.company)).size;
  const validProfiles = data.filter(r => r.profile && r.profile.startsWith('http')).length;
  const connectCTA = data.filter(r => r.title && r.title.includes('Connect')).length;
  const followCTA = data.filter(r => r.title && r.title.includes('Follow')).length;
  const otherCTA = total - connectCTA - followCTA;

  // Issues and specific tracking stats
  const missingProfile = data.filter(r => !r.profile || !r.profile.startsWith('http')).length;
  const notInterested = data.filter(r => r.action === 'Not Interested').length;
  const noAssignee = data.filter(r => !r.assigned_to || r.assigned_to.trim() === '').length;
  const pendingOutreach = data.filter(r => r.assigned_to && r.assigned_to.trim() !== '' && (!r.action || r.action.trim() === '' || r.action === 'Select')).length;

  // Category breakdown
  const catMap: Record<string, number> = {};
  data.forEach(r => {
    const cat = r.role_category || 'Uncategorized';
    catMap[cat] = (catMap[cat] || 0) + 1;
  });

  const categoryBreakdown: CategoryBreakdown[] = Object.entries(catMap)
    .filter(([k]) => k !== '')
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
      color: CATEGORY_COLORS[name] || '#64748B',
    }));

  // Assignee stats (assigned_to)
  const assigneeMap: Record<string, Record<string, number>> = {};
  data.forEach(r => {
    const assignee = r.assigned_to || 'Unassigned';
    if (!assigneeMap[assignee]) assigneeMap[assignee] = {};
    const cat = r.role_category || '';
    assigneeMap[assignee][cat] = (assigneeMap[assignee][cat] || 0) + 1;
  });

  const assigneeStats: AssigneeStats[] = Object.entries(assigneeMap)
    .filter(([k]) => k !== '' && k !== 'Unassigned')
    .map(([name, cats]) => ({
      name,
      total: Object.values(cats).reduce((a, b) => a + b, 0),
      compliance: cats['Compliance, Risk & Legal'] || 0,
      executive: cats['Executive Leadership & Founders'] || 0,
      engineering: cats['Engineering & Technology'] || 0,
      sales: cats['Sales & Marketing'] || 0,
      research: cats['Data & Research'] || 0,
      uncategorized: (cats['Uncategorized'] || 0) + (cats[''] || 0),
    }))
    .sort((a, b) => b.total - a.total);

  // Who performed outreach (actioned_by stats)
  const actionedByMap: Record<string, Record<string, number>> = {};
  data.forEach(r => {
    // Only track if an action is performed and actioned_by is present
    const name = r.actioned_by && r.actioned_by.trim() !== '' ? r.actioned_by.trim() : 'Unallocated';
    if (!actionedByMap[name]) actionedByMap[name] = {};
    const action = r.action || 'Pending';
    actionedByMap[name][action] = (actionedByMap[name][action] || 0) + 1;
  });

  const actionedByStats: ActionedByStats[] = Object.entries(actionedByMap)
    .filter(([k]) => k !== 'Unallocated')
    .map(([name, actions]) => ({
      name,
      total: Object.values(actions).reduce((a, b) => a + b, 0),
      messaged: actions['Messaged'] || 0,
      connected: actions['Connected'] || 0,
      replied: actions['Replied'] || 0,
      meetingBooked: actions['Meeting Booked'] || 0,
      notInterested: actions['Not Interested'] || 0,
      followUp: actions['Follow Up'] || 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Top companies
  const companyMap: Record<string, number> = {};
  data.forEach(r => {
    companyMap[r.company] = (companyMap[r.company] || 0) + 1;
  });

  const topCompanies: CompanyData[] = Object.entries(companyMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([company, count]) => ({ company, count }));

  // Region data
  const regionMap: Record<string, number> = {};
  data.forEach(r => {
    const region = r.region && r.region !== 'NONE' ? r.region : 'Unknown';
    regionMap[region] = (regionMap[region] || 0) + 1;
  });

  const regionData: RegionData[] = Object.entries(regionMap)
    .sort((a, b) => b[1] - a[1])
    .map(([region, count]) => ({
      region: region === '' ? 'Unknown' : region,
      count,
      percentage: Math.round((count / total) * 100),
    }));

  // Action data
  const ACTIONS = [
    { action: 'Not Actioned', count: total - actioned, color: '#64748B' },
    { action: 'Selected', count: data.filter(r => r.action === 'Select').length, color: '#3B82F6' },
    { action: 'Connect CTA', count: connectCTA, color: '#06B6D4' },
    { action: 'Follow CTA', count: followCTA, color: '#8B5CF6' },
  ];

  return {
    stats: {
      totalLeads: total,
      actioned,
      notActioned: total - actioned,
      uniqueCompanies,
      validProfiles,
      connectCTA,
      followCTA,
      otherCTA,
      missingProfile,
      notInterested,
      noAssignee,
      pendingOutreach,
    },
    categoryBreakdown,
    assigneeStats,
    actionedByStats,
    topCompanies,
    regionData,
    actionData: ACTIONS,
    leads: data,
  };
}
