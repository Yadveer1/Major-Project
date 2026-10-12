import { Link } from 'react-router-dom';
import { ShieldX, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function UnauthorizedPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-3xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400 flex items-center justify-center mb-6 shadow-sm">
        <ShieldX className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        Access Restricted
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-2 mb-8">
        You do not have the required institutional permissions or role to view this operational zone. Please contact your campus administrator if you believe this is an error.
      </p>
      <Link to="/">
        <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Return to Portal
        </Button>
      </Link>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-6xl font-extrabold text-slate-300 dark:text-slate-700 tracking-tight">
        404
      </h1>
      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-4">
        Page not found
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-2 mb-8">
        The campus link you followed may be broken or the resource has been removed.
      </p>
      <Link to="/">
        <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Back to UniNexa Home
        </Button>
      </Link>
    </div>
  );
}
