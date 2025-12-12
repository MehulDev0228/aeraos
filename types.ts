import React from 'react';

export type UserRole = 'USER' | 'DEVELOPER' | null;
export type ViewState = 'LANDING' | 'AUTH' | 'DASHBOARD_USER' | 'DASHBOARD_DEV';

export interface Agent {
  id: string;
  name: string;
  role: string;
  category: 'SALES' | 'DEV' | 'FINANCE' | 'HR' | 'CONTENT';
  pricing: string;
  installs: string;
  description: string;
  color: 'green' | 'pink' | 'yellow' | 'blue';
  verified?: boolean;
  capabilities?: string[];
  integrations?: string[];
}

export interface TaskLog {
  id: string;
  agentName: string;
  action: string;
  timestamp: string;
  status: 'COMPLETED' | 'PROCESSING' | 'QUEUED' | 'FAILED';
}

export interface StatItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
}
