import { createFileRoute } from '@tanstack/react-router';
import { AuditShell } from '@/components/audit/AuditShell';
export const Route = createFileRoute('/audit')({ component: AuditShell });