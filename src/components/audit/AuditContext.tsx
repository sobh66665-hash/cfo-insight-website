import { createContext, useContext, useState, type ReactNode } from 'react';
import { createDemoEngagements, type Engagement } from '@/lib/audit-model';

type AuditContextValue = { engagements: Engagement[]; update: (id: string, transform: (engagement: Engagement) => Engagement) => void; add: (engagement: Engagement) => void };
const AuditContext = createContext<AuditContextValue | null>(null);
export function AuditProvider({ children }: { children: ReactNode }) {
  const [engagements, setEngagements] = useState(createDemoEngagements);
  const update: AuditContextValue['update'] = (id, transform) => setEngagements(previous => previous.map(e => e.id === id ? transform(e) : e));
  const add: AuditContextValue['add'] = engagement => setEngagements(previous => [engagement, ...previous]);
  return <AuditContext.Provider value={{ engagements, update, add }}>{children}</AuditContext.Provider>;
}
export function useAudit() {
  const value = useContext(AuditContext);
  if (!value) throw new Error('Audit workspace provider is required');
  return value;
}
