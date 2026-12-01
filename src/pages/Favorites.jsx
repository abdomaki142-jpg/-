import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogIn } from 'lucide-react';
import { useLiveShared } from '../lib/useLive';
import { usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import RecitationRow from '../components/RecitationRow';

export default function Favorites() {
  const { user, favorites, toggleFavorite, signIn } = useApp();
  const { data: recitations } = useLiveShared('recitations', { order: '-createdAt' });
  const { playQueue } = usePlayer();

  const list = useMemo(() => {
    const byId = {};
    (recitations || []).forEach((r) => {
      byId[r.id] = r;
    });
    return Object.keys(favorites || {})
      .map((id) => byId[id] || favorites[id])
      .filter(Boolean);
  }, [favorites, recitations]);

  const queue = useMemo(() => list.filter((r) => r.audioUrl), [list]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md card-surface rounded-[1.8rem] p-9 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f6ecd4] text-[#8a6a14]">
          <Heart size={24} />
        </span>
        <h2 className="font-display mt-4 text-2xl text-[#0e3b2e]">مفضلتك الخاصة</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5b7a6c]">
          سجّل الدخول لتحفظ التلاوات التي تحبها وتجدها على كل أجهزتك.
        </p>
        <button onClick={() => signIn()} className="btn-ink mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold">
          <LogIn size={16} /> تسجيل الدخول
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] text-[#b9912c]">محفوظاتك</p>
        <h1 className="font-display text-3xl text-[#0e3b2e]">المفضلة</h1>
        <p className="mt-1 text-xs text-[#5b7a6c]">{list.length} تلاوة محفوظة</p>
      </div>

      {list.length ? (
        <div className="space-y-2.5">
          {list.map((rec) => {
            const qi = queue.findIndex((r) => r.id === rec.id);
            return (
              <RecitationRow
                key={rec.id}
                rec={rec}
                onPlay={() => playQueue(queue, Math.max(0, qi))}
                isFavorite
                onToggleFavorite={() => toggleFavorite(rec)}
              />
            );
          })}
        </div>
      ) : (
        <div className="rounded-[1.8rem] border border-dashed border-[#b9912c]/45 bg-white/70 p-10 text-center">
          <p className="font-display text-lg text-[#0e3b2e]">المفضلة فارغة</p>
          <p className="mt-2 text-sm text-[#5b7a6c]">اضغط على القلب بجانب أي تلاوة لحفظها هنا.</p>
          <Link to="/library" className="btn-ghost mt-5 inline-block rounded-full px-5 py-2.5 text-sm">
            استعراض المكتبة
          </Link>
        </div>
      )}
    </div>
  );
}