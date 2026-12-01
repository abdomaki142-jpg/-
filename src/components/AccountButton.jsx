import { LogIn, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AccountButton() {
  const { user, isOwner, signIn } = useApp();

  return (
    <button
      onClick={() => signIn()}
      className="flex items-center gap-2 rounded-full border border-[#b9912c]/40 bg-white px-3 py-2 text-xs text-[#0e3b2e] shadow-sm transition hover:border-[#b9912c]/80 hover:bg-[#fffdf6]"
    >
      {user ? (
        <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-[#125d46] to-[#0b3d2d] text-[11px] font-bold text-[#f6e2a8]">
          {(user.displayName || user.email || '؟').trim().charAt(0)}
        </span>
      ) : (
        <LogIn size={15} className="text-[#b9912c]" />
      )}
      <span className="hidden sm:inline">{user ? (isOwner ? 'حساب المالك' : 'حسابي') : 'تسجيل الدخول'}</span>
      {!user && <UserRound size={14} className="text-[#b9912c] sm:hidden" />}
    </button>
  );
}