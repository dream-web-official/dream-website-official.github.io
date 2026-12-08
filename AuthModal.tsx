import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { UserProfile } from '../types/studio';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register' | 'admin';
  googleAuthConfigured: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, user: UserProfile) => void;
}

export function AuthModal({
  open,
  initialMode = 'login',
  googleAuthConfigured,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'admin'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [adminViaEnv, setAdminViaEnv] = useState(false);
  const [showGoogleNotice, setShowGoogleNotice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setShowGoogleNotice(false);
  }, [initialMode, open]);

  useEffect(() => {
    if (!open || mode !== 'admin') return;
    api
      .getAdminStatus()
      .then((res) => {
        setAdminConfigured(res.configured);
        setAdminViaEnv(res.viaEnv);
      })
      .catch(() => {
        setAdminConfigured(true);
      });
  }, [open, mode]);

  if (!open) return null;

  const handleCustomerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      if (mode === 'register') {
        const res = await api.register({ displayName, email, password, company });
        onAuthenticated(res.token, res.user);
      } else {
        const res = await api.login({ email, password });
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      if (adminConfigured === false) {
        const res = await api.claimAdmin({
          passcode: adminPasscode,
          ownerEmail: ownerEmail.trim() || undefined,
        });
        onAuthenticated(res.token, res.user);
      } else {
        const res = await api.loginAdmin({ passcode: adminPasscode });
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Administrator verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-[#C6A15B]/45 bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A15B]">
              DREAM WEB STUDIO
            </p>
            <h2
              id="auth-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#0B291F]"
            >
              {mode === 'admin'
                ? adminConfigured === false
                  ? 'First-Run Admin Setup'
                  : 'Studio Admin Access'
                : mode === 'register'
                  ? 'Create Client Account'
                  : 'Client Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#52665C] hover:bg-[#E8EFE7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode !== 'admin' ? (
          <>
            <div className="mt-5 grid grid-cols-2 rounded-md bg-[#E8EFE7] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`min-h-[38px] rounded text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-[#123D30] text-[#F8F9F5]' : 'text-[#52665C]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`min-h-[38px] rounded text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-[#123D30] text-[#F8F9F5]' : 'text-[#52665C]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowGoogleNotice((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-md border border-[#123D30]/20 bg-[#F8F9F5] px-4 py-2 text-sm font-medium text-[#0B291F] hover:bg-[#E8EFE7] transition-colors cursor-pointer"
              >
                <span className="font-semibold text-[#123D30]">G</span>
                <span>Continue with Google</span>
              </button>

              {showGoogleNotice && !googleAuthConfigured && (
                <div className="mt-2.5 rounded-md border border-[#C6A15B]/50 bg-[#F2F0E8] p-3 text-xs leading-relaxed text-[#0B291F]">
                  Google Sign-In requires Firebase Authentication configuration (see{' '}
                  <code className="font-mono">README.md</code>). Use Email Sign-In or Create Account
                  below to access your client dashboard immediately.
                </div>
              )}
            </div>

            <div className="my-5 flex items-center gap-3 text-xs text-[#52665C]">
              <span className="h-px flex-1 bg-[#E8EFE7]" />
              <span>or continue with email</span>
              <span className="h-px flex-1 bg-[#E8EFE7]" />
            </div>

            <form onSubmit={handleCustomerSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-[#0B291F]"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-company"
                      className="block text-xs font-medium text-[#0B291F]"
                    >
                      Brand or Company (Optional)
                    </label>
                    <input
                      id="auth-company"
                      type="text"
                      maxLength={100}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Studio or business name"
                      className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#0B291F]">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#0B291F]"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[46px] w-full items-center justify-center rounded-md bg-[#123D30] px-4 py-2.5 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'register'
                    ? 'Create Client Account'
                    : 'Sign In to Workspace'}
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={handleAdminSubmit} className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-md bg-[#E8EFE7] p-3.5 text-xs text-[#123D30]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#123D30]" />
              <p>
                {adminConfigured === false
                  ? 'No server ADMIN_PASSCODE is set yet. Claim your studio owner passcode once below to lock and protect the Private Admin Dashboard.'
                  : adminViaEnv
                    ? 'Enter your configured server ADMIN_PASSCODE to open the Private Admin Dashboard.'
                    : 'Enter your claimed studio administrator passcode to unlock management controls.'}
              </p>
            </div>

            {adminConfigured === false && (
              <div>
                <label
                  htmlFor="admin-owner-email"
                  className="block text-xs font-medium text-[#0B291F]"
                >
                  Studio Owner Email (for project notifications)
                </label>
                <input
                  id="admin-owner-email"
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="owner@yourdomain.com"
                  className="mt-1 w-full min-h-[44px] rounded-md border border-[#123D30]/20 px-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-medium text-[#0B291F]"
              >
                {adminConfigured === false ? 'Create Admin Passcode' : 'Administrator Passcode'}
              </label>
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#52665C]" />
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={8}
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full min-h-[44px] rounded-md border border-[#123D30]/20 pl-9 pr-3.5 text-sm text-[#0B291F] focus:border-[#123D30] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || adminConfigured === null}
              className="flex min-h-[46px] w-full items-center justify-center rounded-md bg-[#0B291F] px-4 py-2.5 text-sm font-semibold text-[#D8B56C] hover:bg-[#123D30] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading
                ? 'Verifying...'
                : adminConfigured === false
                  ? 'Claim Admin Passcode & Enter'
                  : 'Unlock Admin Dashboard'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="w-full text-center text-xs text-[#52665C] hover:text-[#0B291F] cursor-pointer"
            >
              Back to Client Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
