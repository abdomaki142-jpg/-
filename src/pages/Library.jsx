import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useLiveShared } from '../lib/useLive';
import { usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import RecitationRow from '../components/RecitationRow';
import { EmptyLibrary, Ornament } from './Home';

export default function Library() {
  const { data: recitations, loading } = useLiveShared('recitations', { order: '-createdAt' });
  const { data: sections } = useLiveShared('sections', { order: 'order' });
  const { favorites, toggleFavorite, isOwner } = useApp();
  const { playQueue } = usePlayer();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');

  const activeSection = params.get('section') || 'all';

  const filtered = useMemo(() => {
    const term = q.trim();
    return (recitations || []).filter((r) => {
      if (activeSection !== 'all' && r.sectionId !== activeSection) return false;
      if (!term) return true;
      return (
        (r.title || '').includes(term) ||
        (r.description || '').includes(term) ||
        (r.sectionName || '').includes(term)
      );
    });
  }, [recitations, activeSection, q]);

  const queue = useMemo(() => filtered.filter((r) => r.audioUrl), [filtered]);

  return (
    <div className="space-y-6">
      <div className="card-surface relative overflow-hidden rounded-[1.8rem] p-5 md:p-7">
        <div className="ornament-field pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-[0.28em] text-[#b9912c]">المكتبة الصوتية</p>
            <h1 className="hero-title mt-1 text-3xl text-[#0e3b2e] md:text-4xl">المكتبة</h1>
            <p className="mt-2 text-xs text-[#5b7a6c]">
              {filtered.length} تلاوة {activeSection !== 'all' ? 'في هذا القسم' : 'في المكتبة'}
            </p>
          </div>
          <Ornament className="hidden h-4 w-40 text-[#b9912c] md:block" />
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            size={17}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#b9912c]"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن سورة أو تلاوة…"
            className="w-full rounded-full border border-[#0e3b2e]/12 bg-white py-3.5 pr-11 pl-11 text-sm text-[#0e3b2e] placeholder:text-[#5b7a6c]/60 shadow-[0_16px_34px_-30px_rgba(14,59,46,0.8)] focus:border-[#b9912c] focus:outline-none focus:ring-2 focus:ring-[#b9912c]/15"
          />
          {q ? (
            <button
              onClick={() => setQ('')}
              className="absolute left-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[#5b7a6c] hover:bg-[#0e3b2e]/5"
            >
              <X size={14} />
            </button>
          ) : null}
        </div>
        <span className="hidden items-center gap-2 rounded-full border border-[#0e3b2e]/12 bg-white px-3.5 py-2.5 text-[11px] text-[#5b7a6c] md:flex">
          <SlidersHorizontal size={14} className="text-[#b9912c]" /> {queue.length} قابلة للتشغيل
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={activeSection === 'all'} onClick={() => setParams({})}>
          الكل
        </Chip>
        {(sections || []).map((s) => (
          <Chip key={s.id} active={activeSection === s.id} onClick={() => setParams({ section: s.id })}>
            {s.name}
          </Chip>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[70px] animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="space-y-2.5">
          {filtered.map((rec) => {
            const qi = queue.findIndex((r) => r.id === rec.id);
            return (
              <RecitationRow
                key={rec.id}
                rec={rec}
                onPlay={() => playQueue(queue, Math.max(0, qi))}
                isFavorite={!!favorites[rec.id]}
                onToggleFavorite={() => toggleFavorite(rec)}
              />
            );
          })}
        </div>
      ) : (
        <EmptyLibrary isOwner={isOwner} />
      )}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-xs transition ${
        active
          ? 'btn-gold font-bold'
          : 'border border-[#0e3b2e]/12 bg-white text-[#3b6153] hover:border-[#b9912c]/45'
      }`}
    >
      {children}
    </button>
  );
}