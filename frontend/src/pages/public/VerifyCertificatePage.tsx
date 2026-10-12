import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  CheckCircle2,
  XCircle,
  Search,
  Calendar,
  User,
  Sparkles,
  ShieldCheck,
  FileCheck,
} from 'lucide-react';
import { certificateApi } from '@/api/certificateApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatDate } from '@/utils/formatters';

export function VerifyCertificatePage() {
  const { certificateNumber: paramCertNumber } = useParams<{ certificateNumber: string }>();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState(paramCertNumber || '');
  const [activeCert, setActiveCert] = useState<string | null>(
    paramCertNumber && paramCertNumber !== 'DEMO' ? paramCertNumber : null
  );

  useEffect(() => {
    if (paramCertNumber && paramCertNumber !== 'DEMO') {
      setActiveCert(paramCertNumber);
      setSearchTerm(paramCertNumber);
    }
  }, [paramCertNumber]);

  const {
    data: certResult,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['certificate-verify', activeCert],
    queryFn: async () => {
      if (!activeCert) return null;
      const res = await certificateApi.verifyCertificate(activeCert);
      return res.data;
    },
    enabled: !!activeCert,
    retry: false,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setActiveCert(searchTerm.trim());
    navigate(`/verify-certificate/${encodeURIComponent(searchTerm.trim())}`, { replace: true });
  };

  return (
    <div className="py-16 px-4 sm:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Public Credential Verification</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
          Verify UniNexa Certificate
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-lg mx-auto">
          Enter the official certificate identifier to cryptographically verify credentials issued by campus departments and clubs.
        </p>

        {/* Search input form */}
        <form onSubmit={handleSearch} className="mt-8 flex gap-3 max-w-xl mx-auto">
          <Input
            placeholder="e.g. CERT-2026-000123"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            className="text-base"
          />
          <Button type="submit" size="md" isLoading={isLoading}>
            Verify
          </Button>
        </form>
      </div>

      {/* Verification Results Box */}
      {activeCert && (
        <div className="mt-8">
          {isLoading ? (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm animate-pulse">
              <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">
                Checking institutional ledger for {activeCert}...
              </p>
            </div>
          ) : isError || !certResult ? (
            <div className="p-8 sm:p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Certificate Not Found
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
                No verified institutional certificate exists with reference ID{' '}
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {activeCert}
                </span>
                . Please verify the code or contact the campus administrator.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-500 shadow-xl overflow-hidden animate-slide-up">
              {/* Header banner */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 sm:p-8 flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-widest font-bold text-emerald-100">
                      Status: Verified
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold">Valid UniNexa Credential</h2>
                  </div>
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-xs text-emerald-100">Certificate Reference</p>
                  <p className="font-mono font-bold text-sm tracking-wider">
                    {certResult.certificateNumber}
                  </p>
                </div>
              </div>

              {/* Certificate details */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Recipient Student
                    </span>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-1">
                      <User className="w-4 h-4 text-brand-600" />
                      {certResult.studentName}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Event / Program
                    </span>
                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-1">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      {certResult.eventTitle}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Award Type
                    </span>
                    <p className="text-base font-semibold text-brand-700 dark:text-brand-300 mt-1">
                      {certResult.certificateType}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Issue Date
                    </span>
                    <p className="text-base text-slate-700 dark:text-slate-300 flex items-center gap-2 mt-1">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {formatDate(certResult.issuedAt)}
                    </p>
                  </div>
                </div>

                {certResult.description && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Description / Citation
                    </span>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {certResult.description}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-500" />
                    Verified directly against UniNexa institutional ledger
                  </span>
                  <span>Ref: {certResult.certificateNumber}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
