import React from 'react';
import { cn } from '@/utils/cn';
import { ComplaintPriority, ComplaintStatus, SlaStatus } from '@/types/complaint';
import { BookingStatus } from '@/types/facility';
import { RoleType } from '@/types/auth';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'slate' | 'brand' | 'success' | 'warning' | 'danger' | 'purple';
  dot?: boolean;
}

export function Badge({
  className,
  variant = 'slate',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variants = {
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    warning: 'bg-tangerine-50 text-tangerine-900 dark:bg-tangerine-950/60 dark:text-tangerine-300 border-tangerine-200 dark:border-tangerine-800',
    danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    purple: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  };

  const dotColors = {
    slate: 'bg-slate-400',
    brand: 'bg-brand-500',
    success: 'bg-emerald-500',
    warning: 'bg-tangerine-500',
    danger: 'bg-rose-500',
    purple: 'bg-purple-500',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors',
        variants[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: ComplaintStatus | BookingStatus | string }) {
  switch (status) {
    case 'SUBMITTED':
    case 'PENDING':
      return <Badge variant="warning" dot>{status}</Badge>;
    case 'ASSIGNED':
    case 'IN_PROGRESS':
      return <Badge variant="brand" dot>{status.replace('_', ' ')}</Badge>;
    case 'RESOLVED':
    case 'APPROVED':
    case 'COMPLETED':
      return <Badge variant="success" dot>{status}</Badge>;
    case 'REJECTED':
    case 'CANCELLED':
    case 'CLOSED':
      return <Badge variant="slate" dot>{status}</Badge>;
    case 'REOPENED':
      return <Badge variant="danger" dot>{status}</Badge>;
    default:
      return <Badge variant="slate">{status}</Badge>;
  }
}

export function PriorityBadge({ priority }: { priority: ComplaintPriority | string }) {
  switch (priority) {
    case 'URGENT':
      return <Badge variant="danger" dot>⚡ URGENT</Badge>;
    case 'CRITICAL':
      return <Badge variant="danger" dot>⚡ CRITICAL</Badge>;
    case 'HIGH':
      return <Badge variant="danger" dot>▲ HIGH</Badge>;
    case 'MEDIUM':
      return <Badge variant="warning" dot>◆ MEDIUM</Badge>;
    case 'LOW':
      return <Badge variant="slate" dot>▼ LOW</Badge>;
    default:
      return <Badge variant="slate">{priority}</Badge>;
  }
}

export function SlaBadge({ slaStatus }: { slaStatus: SlaStatus | string }) {
  switch (slaStatus) {
    case 'WITHIN_SLA':
      return <Badge variant="success" dot>✓ Within SLA</Badge>;
    case 'AT_RISK':
      return <Badge variant="warning" dot>⚠ SLA At Risk</Badge>;
    case 'BREACHED':
      return <Badge variant="danger" dot>✕ SLA Breached</Badge>;
    case 'RESOLVED':
      return <Badge variant="slate" dot>✓ Resolved</Badge>;
    default:
      return <Badge variant="slate">{slaStatus}</Badge>;
  }
}

export function RoleBadge({ role }: { role: RoleType | string }) {
  switch (role) {
    case 'SUPER_ADMIN':
      return <Badge variant="purple">Super Admin</Badge>;
    case 'ADMIN':
      return <Badge variant="brand">Admin</Badge>;
    case 'HOD':
      return <Badge variant="brand">HOD</Badge>;
    case 'CLUB_COORDINATOR':
      return <Badge variant="purple">Club Coordinator</Badge>;
    case 'STAFF':
      return <Badge variant="warning">Staff</Badge>;
    case 'FACULTY':
      return <Badge variant="brand">Faculty</Badge>;
    case 'STUDENT':
      return <Badge variant="success">Student</Badge>;
    default:
      return <Badge variant="slate">{role}</Badge>;
  }
}
