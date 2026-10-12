import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, Search, Filter, Clock } from 'lucide-react';
import { analyticsApi } from '@/api/analyticsApi';
import { Input } from '@/components/ui/Input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime } from '@/utils/formatters';

export function AuditLogsPage() {
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: logsData, isLoading } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn: async () => {
      const res = await analyticsApi.getAuditLogs(page, 20);
      return res.data;
    },
  });

  const logs = logsData?.content || [];
  const totalElements = logsData?.totalElements || 0;
  const totalPages = logsData?.totalPages || 0;

  const filteredLogs = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.actorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.entityType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-amber-500" />
          Security Audit Logs & Compliance Telemetry
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Immutable audit trails of role assignments, status transitions, and privileged actions
        </p>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Input
          placeholder="Filter logs by actor, action type, or entity..."
          leftIcon={<Search className="w-4 h-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : filteredLogs.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No audit entries"
          description="Security telemetry entries will appear as privileged operations are performed."
        />
      ) : (
        <div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target Entity</TableHead>
                <TableHead>State Transition</TableHead>
                <TableHead>Client IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs text-slate-500 font-mono whitespace-nowrap">
                    {formatDateTime(log.timestamp)}
                  </TableCell>
                  <TableCell className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                    <div>
                      <span>{log.actorName}</span>
                      {log.actorEmail && (
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {log.actorEmail}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs font-mono">
                    {log.entityType} #{log.entityId}
                  </TableCell>
                  <TableCell className="text-xs max-w-xs truncate">
                    {log.oldValue || log.newValue ? (
                      <span className="font-mono text-[11px] text-slate-500">
                        {log.oldValue || '∅'} →{' '}
                        <span className="text-emerald-600 font-bold">{log.newValue}</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-slate-400 font-mono">
                    {log.ipAddress || '127.0.0.1'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            size={20}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
