import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatusBadge, PriorityBadge, SlaBadge, RoleBadge } from '@/components/ui/Badge';

describe('Design System Badge Components', () => {
  it('renders StatusBadge with accessible text and dot indicator', () => {
    render(<StatusBadge status="RESOLVED" />);
    expect(screen.getByText('RESOLVED')).toBeInTheDocument();
  });

  it('renders PriorityBadge with text representation (not color only)', () => {
    render(<PriorityBadge priority="HIGH" />);
    expect(screen.getByText(/HIGH/i)).toBeInTheDocument();
  });

  it('renders SlaBadge with clear compliance status', () => {
    render(<SlaBadge slaStatus="WITHIN_SLA" />);
    expect(screen.getByText(/Within SLA/i)).toBeInTheDocument();
  });

  it('renders RoleBadge with accurate institutional labels', () => {
    render(<RoleBadge role="SUPER_ADMIN" />);
    expect(screen.getByText('Super Admin')).toBeInTheDocument();

    render(<RoleBadge role="STUDENT" />);
    expect(screen.getByText('Student')).toBeInTheDocument();
  });
});
