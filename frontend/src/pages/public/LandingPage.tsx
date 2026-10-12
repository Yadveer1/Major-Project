import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Building2,
  Award,
  Users,
  Bell,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function LandingPage() {
  const capabilities = [
    {
      icon: AlertCircle,
      title: 'Complaints & SLA',
      description: 'Intelligent triage, auto-categorization, SLA countdowns, and real-time updates.',
    },
    {
      icon: Building2,
      title: 'Facilities & Bookings',
      description: 'Check hall & lab availability, request reservations, and prevent conflicting slots.',
    },
    {
      icon: Calendar,
      title: 'Events & QR Attendance',
      description: 'Discover university events, 1-click student registration, and instant QR verification.',
    },
    {
      icon: Users,
      title: 'Clubs & Societies',
      description: 'Browse campus organizations, recruitment applications, member rosters, and task boards.',
    },
    {
      icon: Award,
      title: 'Digital Certificates',
      description: 'Cryptographically verifiable completion and achievement credentials issued directly.',
    },
    {
      icon: Bell,
      title: 'Notices & Bulletin',
      description: 'Targeted broadcast announcements, emergency alerts, and departmental notices.',
    },
    {
      icon: BarChart3,
      title: 'Campus Analytics',
      description: 'Real-time operational dashboards, resolution trends, and facility utilization rates.',
    },
    {
      icon: ShieldCheck,
      title: 'Audit & Compliance',
      description: 'Immutable security telemetry and audit trails for institution-wide governance.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 px-4 sm:px-8 bg-gradient-to-b from-brand-50/50 via-white to-white dark:from-slate-900/50 dark:via-slate-950 dark:to-slate-950">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/80 dark:text-brand-300 border border-brand-200 dark:border-brand-800 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>UniNexa — Unified Smart Campus Operations Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.15]">
            One Campus.{' '}
            <span className="bg-gradient-to-r from-brand-600 via-emerald-600 to-tangerine-600 bg-clip-text text-transparent">
              Infinite Possibilities.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            UniNexa is the unified smart campus operations platform that centralizes grievance resolution, venue booking, event operations, student societies, verifiable credentials, and administrative telemetry into a single, high-performance ecosystem.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Get Started as Student
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">
                Sign in to Portal
              </Button>
            </Link>
            <Link to="/verify-certificate/DEMO">
              <Button size="lg" variant="ghost">
                Verify a Certificate
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="py-20 px-4 sm:px-8 bg-ivory-100/60 dark:bg-slate-900/30 border-y border-ivory-200 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-widest font-bold text-brand-600 dark:text-brand-400">
              Core Capabilities
            </h2>
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-2">
              Everything your institution needs to operate at peak efficiency.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((cap, i) => {
              const Icon = cap.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-500/40 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="workflow" className="py-20 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-xs uppercase tracking-widest font-bold text-brand-600 dark:text-brand-400">
            How It Works
          </h2>
          <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-2 mb-14">
            Transparent, trackable campus workflows.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md">
                1
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Submit
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                File complaint, request service, or reserve venue with smart validation.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md">
                2
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Track
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Monitor step-by-step progress, timeline logs, and active SLA countdowns.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md">
                3
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Resolve
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Authorized staff fulfills the task with resolution proof and notes.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md">
                4
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Improve
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Submit star rating feedback and enrich institutional analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Security */}
      <section id="security" className="py-20 px-4 sm:px-8 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-900/60 text-brand-300 border border-brand-700 mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
              <span>Enterprise Grade Security</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              Built on institutional trust and cryptographic verification.
            </h2>
            <p className="text-slate-300 text-sm mt-4 leading-relaxed">
              Every sensitive transaction, status change, and role assignment is validated strictly by the Spring Boot backend with immutable audit logs and JWT protection.
            </p>

            <ul className="mt-6 space-y-3">
              {[
                'Strict Role-Based Access Control (RBAC) across 7 specialized roles',
                'Cryptographically verifiable digital certificates with public lookup',
                'Conflict-safe transactional booking engine',
                'Real-time STOMP WebSocket notification delivery',
              ].map((text, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-slate-800/60 border border-slate-700 space-y-6">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-amber-400" />
              <h3 className="text-lg font-semibold">Live Operational Status</h3>
            </div>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex justify-between py-2 border-b border-slate-700/60">
                <span>Core REST Gateway</span>
                <span className="text-emerald-400 font-semibold">ONLINE (HTTP 200)</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-700/60">
                <span>STOMP WebSocket Broker</span>
                <span className="text-emerald-400 font-semibold">ACTIVE (/ws)</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-700/60">
                <span>SLA Automated Monitoring Engine</span>
                <span className="text-emerald-400 font-semibold">RUNNING</span>
              </div>
              <div className="flex justify-between py-2">
                <span>Digital Certificate Verification</span>
                <span className="text-emerald-400 font-semibold">READY</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
