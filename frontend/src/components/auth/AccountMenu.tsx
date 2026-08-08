import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';

const roleLabels = {
  ADMIN: 'Quản trị viên',
  MANAGER: 'Quản lý',
  SALES: 'Nhân viên Sales',
} as const;

export default function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return null;
  }

  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  async function handleLogout() {
    setSubmitting(true);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3 px-8 py-4'}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent-mint/40 bg-accent-mint/10 font-mono text-xs font-semibold text-accent-mint">
        {initials}
      </div>
      {!compact ? (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text-strong">{user.name}</p>
          <p className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted">
            {roleLabels[user.role]}
          </p>
        </div>
      ) : null}
      <button
        aria-label="Đăng xuất"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-surface-line text-text-muted transition hover:border-danger-soft hover:text-danger-soft disabled:opacity-50"
        disabled={submitting}
        onClick={handleLogout}
        title="Đăng xuất"
        type="button"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}
