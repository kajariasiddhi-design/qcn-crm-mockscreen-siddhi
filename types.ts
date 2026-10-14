import React from 'react';

export enum AppSection {
  Accounts = 'Accounts',
  Pipeline = 'Pipeline',
  Quotations = 'Quotations',
  Campaigns = 'Campaigns',
  TasksActivity = 'Tasks & Activity',
  MarketingEnablement = 'Marketing & Enablement',
  AnalyticsPerformance = 'Analytics & Performance',
  // New sections for specialized views
  MyTeam = 'My Team',
  QuotationsCampaigns = 'Quotations & Campaigns'
}

export interface NavItem {
  id: AppSection;
  icon: React.ReactNode;
  label: string;
}

export interface StatCardProps {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
}