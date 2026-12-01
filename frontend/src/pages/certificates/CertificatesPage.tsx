import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import {
  Award,
  Sparkles,
  ExternalLink,
  Download,
  Calendar,
  CheckCircle2,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { certificateApi } from '@/api/certificateApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate } from '@/utils/formatters';
import { CertificateResponse, CertificateType } from '@/types/certificate';
import toast from 'react-hot-toast';

export function CertificatesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [previewCert, setPreviewCert] = useState<CertificateResponse | null>(null);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  // Issue Form State
  const [studentId, setStudentId] = useState('');
  const [eventId, setEventId] = useState('');
  const [certType, setCertType] = useState<CertificateType>('PARTICIPATION');
  const [description, setDescription] = useState('');

  const isStaffOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'CLUB_COORDINATOR' ||
    user?.role === 'STAFF';

  const { data: rawCertificates, isLoading } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: async () => {
      const res = await certificateApi.getMyCertificates();
      return res.data || [];
    },
  });

  const certificates: CertificateResponse[] = Array.isArray(rawCertificates)
    ? rawCertificates
    : Array.isArray((rawCertificates as any)?.content)
    ? (rawCertificates as any).content
    : [];

  const issueMutation = useMutation({
    mutationFn: certificateApi.issueCertificate,
    onSuccess: (res) => {
      toast.success(`Certificate ${res.data.certificateNumber} issued successfully!`);
      queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
      setIsIssueModalOpen(false);
      setStudentId('');
      setEventId('');
      setDescription('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to issue certificate');
    },
  });

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !eventId) {
      toast.error('Please enter student ID and event ID');
      return;
    }
    issueMutation.mutate({
      studentId: Number(studentId),
      eventId: Number(eventId),
      certificateType: certType,
      description,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Digital Certificates & Verifiable Credentials
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Official institutional certificates issued for events, hackathons, and activities
          </p>
        </div>
        {isStaffOrAdmin && (
          <Button
            onClick={() => setIsIssueModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Issue Certificate
          </Button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates available yet"
          description="Attend registered workshops and events to earn verifiable digital credentials."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-brand-500/40 transition-all p-6 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shadow-sm">
                    <Award className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                </div>

                <div>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {cert.certificateNumber}
                  </span>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mt-1 line-clamp-2">
                    {cert.eventTitle}
                  </h3>
                  <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                    {cert.certificateType}
                  </p>
                  {cert.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                      {cert.description}
                    </p>
                  )}
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Issued on {formatDate(cert.issuedAt)}</span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button
                  className="flex-1"
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewCert(cert)}
                >
                  View Credential
                </Button>
                <Link
                  to={`/verify-certificate/${cert.certificateNumber}`}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                  title="Verify Certificate Publicly"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Preview Modal */}
      {previewCert && (
        <Modal
          isOpen={!!previewCert}
          onClose={() => setPreviewCert(null)}
          title="Certificate of Achievement"
          maxWidth="xl"
        >
          <div className="p-8 rounded-2xl bg-gradient-to-b from-amber-50/50 via-white to-amber-50/30 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 border-4 border-amber-300 dark:border-amber-700/60 text-center space-y-6 shadow-inner">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center mx-auto shadow-md">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
                UniNexa Institutional Credential
              </p>
              <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-2">
                Certificate of {previewCert.certificateType}
              </h2>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-500">This is proudly presented to</p>
              <p className="text-2xl font-bold text-brand-700 dark:text-brand-300 font-serif">
                {previewCert.studentName || user?.name}
              </p>
              <p className="text-xs text-slate-500">
                for distinguished excellence and successful completion of
              </p>
              <p className="text-lg font-bold text-slate-800 dark:text-slate-200 pt-1">
                {previewCert.eventTitle}
              </p>
            </div>

            {previewCert.description && (
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto italic">
                &ldquo;{previewCert.description}&rdquo;
              </p>
            )}

            <div className="pt-6 border-t border-amber-200/60 dark:border-amber-900/60 flex items-center justify-between text-xs text-slate-400">
              <div className="text-left font-mono">
                <span className="block text-[10px]">VERIFICATION ID</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {previewCert.certificateNumber}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px]">ISSUED DATE</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {formatDate(previewCert.issuedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setPreviewCert(null)}>
              Close
            </Button>
            <Button
              onClick={() => window.print()}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Print / Save PDF
            </Button>
          </div>
        </Modal>
      )}

      {/* Issue Modal */}
      <Modal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        title="Issue Institutional Certificate"
      >
        <form onSubmit={handleIssueSubmit} className="space-y-4">
          <Input
            label="Student System User ID"
            placeholder="e.g. 6"
            type="number"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
          />

          <Input
            label="Event ID"
            placeholder="e.g. 1"
            type="number"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            required
          />

          <Select
            label="Certificate Type"
            value={certType}
            onChange={(e) => setCertType(e.target.value as CertificateType)}
            options={[
              { label: 'Participation', value: 'PARTICIPATION' },
              { label: 'Volunteer', value: 'VOLUNTEER' },
              { label: 'Runner-up', value: 'RUNNER_UP' },
              { label: 'Winner', value: 'WINNER' },
              { label: 'Coordinator', value: 'COORDINATOR' },
              { label: 'Organizer', value: 'ORGANIZER' },
            ]}
          />

          <Textarea
            label="Citation / Description"
            placeholder="e.g. 1st Place Winner in Campus Hackathon 2026..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsIssueModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={issueMutation.isPending}>
              Issue Certificate
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
