import { LockKeyhole, ShieldCheck, Sparkles, UsersRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import Input from '../components/ui/Input';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useAuth } from '../hooks/useAuth';

const demoAccounts = [
  { email: 'admin@saletrack.ai', label: 'Admin', note: 'Toàn quyền' },
  { email: 'manager@saletrack.ai', label: 'Manager', note: 'Quản lý vận hành' },
  { email: 'sales@saletrack.ai', label: 'Sales', note: 'Dữ liệu được phân vùng' },
] as const;

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@saletrack.ai');
  const [password, setPassword] = useState('Demo@12345');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login({ email, password });
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Không thể đăng nhập');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-5 py-8 text-text-strong sm:px-10 lg:px-16">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent-mint/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 right-0 h-[30rem] w-[30rem] rounded-full bg-accent-amber/10 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-4">
          <img
            className="h-11 w-11 rounded-full border border-surface-line"
            src="/global-sales-logo.svg"
            alt="SaleTrack AI"
          />
          <div>
            <p className="font-display text-2xl font-semibold">SaleTrack AI</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">
              Sales intelligence workspace
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-7rem)] max-w-6xl items-center gap-14 py-14 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-mint/30 bg-accent-mint/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-accent-mint">
            <Sparkles className="h-4 w-4" /> Portfolio-ready CRM
          </span>
          <h1 className="mt-7 font-display text-5xl font-bold leading-[1.05] sm:text-7xl">
            Biến dữ liệu bán hàng thành quyết định rõ ràng.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-text-muted">
            Quản lý đội ngũ, đại lý và cơ hội bán hàng trong một workspace có xác thực, phân quyền và phạm vi dữ liệu
            theo người dùng.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-surface-line bg-surface-card/80 p-5">
              <ShieldCheck className="h-6 w-6 text-accent-mint" />
              <p className="mt-4 font-semibold">Server-side RBAC</p>
              <p className="mt-2 text-sm leading-6 text-text-muted">
                Quyền được kiểm tra tại API, không chỉ ẩn trên giao diện.
              </p>
            </div>
            <div className="rounded-lg border border-surface-line bg-surface-card/80 p-5">
              <UsersRound className="h-6 w-6 text-accent-amber" />
              <p className="mt-4 font-semibold">Ownership scope</p>
              <p className="mt-2 text-sm leading-6 text-text-muted">
                Sales chỉ truy cập dữ liệu thuộc phạm vi được gán.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-surface-line bg-surface-card p-7 shadow-panel sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent-mint/30 bg-accent-mint/10 text-accent-mint">
            <LockKeyhole className="h-6 w-6" />
          </div>
          <h2 className="mt-6 font-display text-3xl font-semibold">Đăng nhập workspace</h2>
          <p className="mt-2 text-sm text-text-muted">Chọn nhanh một tài khoản demo hoặc nhập thông tin của bạn.</p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {demoAccounts.map((account) => (
              <button
                className={`rounded-lg border px-3 py-3 text-left transition ${
                  email === account.email
                    ? 'border-accent-mint bg-accent-mint/10'
                    : 'border-surface-line hover:border-accent-mint/60'
                }`}
                key={account.email}
                onClick={() => {
                  setEmail(account.email);
                  setPassword('Demo@12345');
                  setError(null);
                }}
                type="button"
              >
                <span className="block text-sm font-semibold">{account.label}</span>
                <span className="mt-1 hidden text-[11px] leading-4 text-text-muted sm:block">{account.note}</span>
              </button>
            ))}
          </div>

          <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
            <Input
              autoComplete="email"
              label="Email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
            <Input
              autoComplete="current-password"
              label="Mật khẩu"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
            {error ? (
              <p
                className="rounded-md border border-danger-soft/30 bg-danger-soft/10 px-4 py-3 text-sm text-danger-soft"
                role="alert"
              >
                {error}
              </p>
            ) : null}
            <button
              className="inline-flex h-12 w-full items-center justify-center rounded-md bg-accent-mint font-semibold text-background transition hover:bg-accent-mint/90 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? 'Đang xác thực...' : 'Đăng nhập'}
            </button>
          </form>
          <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
            Demo password: Demo@12345
          </p>
        </section>
      </div>
    </main>
  );
}
