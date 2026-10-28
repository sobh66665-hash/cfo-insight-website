export const auditTabs = ['overview', 'planning', 'program', 'samples', 'workpapers', 'findings', 'reports'] as const;
export type AuditTab = typeof auditTabs[number];
export function isAuditTab(value: unknown): value is AuditTab { return typeof value === 'string' && auditTabs.some(tab => tab === value); }