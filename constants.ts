import { Agent, TaskLog } from './types';

export const AGENTS: Agent[] = [
  {
    id: '1',
    name: 'SalesForce Prime',
    role: 'Lead Generation & CRM',
    category: 'SALES',
    pricing: 'FREE TO START',
    installs: '12k',
    description: 'Autonomous outreach. Finds leads, emails them, and books meetings.',
    color: 'pink',
    verified: true,
    capabilities: ['Email Automation', 'Calendar Booking', 'CRM Sync'],
    integrations: ['Gmail', 'HubSpot', 'LinkedIn']
  },
  {
    id: '2',
    name: 'DevOps Sentinel',
    role: 'Infrastructure Guard',
    category: 'DEV',
    pricing: '$0.05 / FIX',
    installs: '8.1k',
    description: 'Watches your servers. Fixes crashes before you wake up.',
    color: 'green',
    verified: true,
    capabilities: ['Server Monitoring', 'Auto-Scaling', 'Error Logging'],
    integrations: ['AWS', 'GitHub', 'Slack']
  },
  {
    id: '3',
    name: 'FinLedger',
    role: 'Auto-Bookkeeping',
    category: 'FINANCE',
    pricing: 'FREE',
    installs: '5.3k',
    description: 'Categorizes transactions and prepares P&L in real-time.',
    color: 'yellow',
    capabilities: ['Expense Tracking', 'Invoice Generation', 'Tax Prep'],
    integrations: ['Stripe', 'QuickBooks', 'Bank Feeds']
  },
  {
    id: '4',
    name: 'RecruitAI',
    role: 'Talent Scout',
    category: 'HR',
    pricing: '$10 / HIRE',
    installs: '2.1k',
    description: 'Scans LinkedIn, screens candidates, schedules interviews.',
    color: 'blue',
    capabilities: ['Resume Parsing', 'Interview Scheduling', 'Candidate Scoring'],
    integrations: ['LinkedIn', 'Greenhouse', 'Zoom']
  },
  {
    id: '5',
    name: 'ContentDynamo',
    role: 'Social Media Manager',
    category: 'CONTENT',
    pricing: '$20 / MO',
    installs: '15k',
    description: 'Generates and schedules viral content across platforms.',
    color: 'pink',
    capabilities: ['Copywriting', 'Image Gen', 'Scheduling'],
    integrations: ['Twitter', 'Instagram', 'OpenAI']
  }
];

export const MOCK_TASKS: TaskLog[] = [
  { id: '1', agentName: 'SalesForce Prime', action: 'Booked demo with Acme Corp', timestamp: 'Just now', status: 'COMPLETED' },
  { id: '2', agentName: 'DevOps Sentinel', action: 'Restarted failing pod (us-east-1)', timestamp: '12s ago', status: 'COMPLETED' },
  { id: '3', agentName: 'FinLedger', action: 'Reconciled Q3 Stripe payouts', timestamp: '45s ago', status: 'PROCESSING' },
  { id: '4', agentName: 'SalesForce Prime', action: 'Drafted 14 follow-up emails', timestamp: '1m ago', status: 'COMPLETED' },
  { id: '5', agentName: 'RecruitAI', action: 'Screened candidate: J. Doe', timestamp: '5m ago', status: 'QUEUED' },
];

export const DEV_STATS = [
  { label: 'Active Installs', value: '1,204' },
  { label: 'API Calls', value: '45.2k' },
  { label: 'Revenue (MTD)', value: '$4,290' },
];
