import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { apiFetch } from '../../services/api';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setError('No verification token provided in URL link.');
      setLoading(false);
      return;
    }

    const doVerify = async () => {
      try {
        await apiFetch('/auth/verify-email', {
          method: 'POST',
          body: JSON.stringify({ token }),
        });
        setSuccess(true);
      } catch (err: any) {
        setError(err.message || 'Verification token is invalid or expired.');
      } finally {
        setLoading(false);
      }
    };

    doVerify();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white">CareerIQ</span>
        </Link>

        {loading && (
          <div className="py-8 space-y-3">
            <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Verifying your email token...</p>
          </div>
        )}

        {!loading && success && (
          <div className="py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Email Address Verified!</h3>
            <p className="text-xs text-slate-500">Your account is fully verified. Log in to complete onboarding and generate your Career Intelligence profile.</p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm text-white bg-brand-600 hover:bg-brand-500 shadow-md shadow-brand-600/20"
            >
              Log In to Continue
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && error && (
          <div className="py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Verification Failed</h3>
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
            <Link
              to="/login"
              className="inline-block text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
            >
              Return to Login Page
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
