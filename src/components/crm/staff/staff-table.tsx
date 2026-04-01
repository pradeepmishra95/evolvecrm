'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFilteredStaff } from '@/features/staff/utils/get-filtered-staff';
import {
  formatStaffRole,
  getStaffRoleBadgeVariant,
  getStaffStatusBadgeVariant,
} from '@/lib/staff';
import { useStaffStore } from '@/store/use-staff-store';

export function StaffTable() {
  const { staff, search, roleFilter, statusFilter, toggleStaffStatus } = useStaffStore();

  const filteredStaff = getFilteredStaff({
    staff,
    search,
    roleFilter,
    statusFilter,
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-[var(--shadow-soft)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assigned Area</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredStaff.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="py-12 text-center text-[var(--muted)]">
                No staff members found.
              </TableCell>
            </TableRow>
          ) : (
            filteredStaff.map((member) => (
              <TableRow key={member.id}>
                <TableCell className="font-medium">{member.name}</TableCell>
                <TableCell>
                  <Badge variant={getStaffRoleBadgeVariant(member.role)}>
                    {formatStaffRole(member.role)}
                  </Badge>
                </TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>{member.phone}</TableCell>
                <TableCell>
                  <Badge variant={getStaffStatusBadgeVariant(member.status)}>
                    {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell>{member.assignedArea ?? '—'}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant={member.status === 'active' ? 'ghost' : 'secondary'}
                    onClick={() => toggleStaffStatus(member.id)}
                  >
                    {member.status === 'active' ? 'Set Inactive' : 'Activate'}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default StaffTable;
