import { createPortal } from 'react-dom';
import { ChevronUp, Heart, Music4, Pause, Play, SkipForward, X } from 'lucide-react';
import { fmtClock, usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import { LOGO_URL } from '../brand';

function portalTarget() {
  return document.getElementById('app-shell') || document.body;
}

export default function MiniPlayer() {
  const { current, playing, time, duration, error, toggle } = usePlayer();
  const { setExpanded, expanded } = usePlayer();

  if (!current) return null;

  const pct = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <>
      <div className="shrink-0 border-t border-[#b9912c]/25 bg-white/95 backdrop-blur-xl">
        <div className="relative h-[3px] w-full bg-[#0e3b2e]/8">
          <div
            className="absolute inset-y-0 right-0 bg-gradient-to-l from-[#a9820f] via-[#c9a227] to-[#f0d894]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-3 py-2 md:px-8">
          <button
            onClick={toggle}
            className="btn-gold grid h-10 w-10 shrink-0 place-items-center rounded-full"
          >
            {playing ? <Pause size={17} /> : <Play size={17} className="-scale-x-100" />}
          </button>

          <button onClick={() => setExpanded(true)} className="min-w-0 flex-1 text-right">
            <p className="font-display truncate text-sm text-[#0e3b2e]">{current.title}</p>
            <p className="truncate text-[11px] text-[#5b7a6c]">
              {error
                ? error
                : `${current.sectionName ? current.sectionName + ' • ' : ''}${fmtClock(time)} / ${fmtClock(
                    duration,
                  )}`}
            </p>
          </button>

          <button
            onClick={() => setExpanded(true)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#5b7a6c] transition hover:bg-[#b9912c]/10 hover:text-[#8a6a14]"
            aria-label="تكبير المشغّل"
          >
            <ChevronUp size={18} className="-scale-y-100" />
          </button>
        </div>
      </div>

      {expanded ? <ExpandedPlayer /> : null}
    </>
  );
}

export function ExpandedPlayer() {
  const { current, playing, time, duration, error, toggle, next, prev, seek, close, setExpanded, index, queue } =
    usePlayer();
  const { favorites, toggleFavorite } = useApp();

  if (!current) return null;
  const isFav = !!favorites[current.id];

  const content = (
    <div
      className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-[#fbf7ee]"
      style={{ height: 'var(--visual-height, 100dvh)' }}
    >
      <div className="ornament-field pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#f0d894]/45 blur-3xl" />

      <div className="relative flex shrink-0 items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+1rem)]">
        <button
          onClick={() => setExpanded(false)}
          className="grid h-11 w-11 place-items-center rounded-full border border-[#b9912c]/35 bg-white/85 text-[#0e3b2e]"
        >
          <ChevronUp size={20} className="rotate-180" />
        </button>
        <p className="text-[11px] tracking-[0.2em] text-[#8a6a14]">الآن تُشغَّل</p>
        <button
          onClick={close}
          className="grid h-11 w-11 place-items-center rounded-full border border-[#b9912c]/35 bg-white/85 text-[#0e3b2e]"
        >
          <X size={19} />
        </button>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center gap-6 px-6 py-4">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-[#f0d894]/50 blur-2xl" />
          <div className="absolute -inset-2 rounded-t-full rounded-b-[2.4rem] border border-[#b9912c]/40" />
          <img
            src={LOGO_URL}
            alt="الشيخ أحمد عبد القادر"
            className="relative h-48 w-48 rounded-t-full rounded-b-[2rem] object-cover shadow-[0_30px_60px_-34px_rgba(14,59,46,0.6)] md:h-56 md:w-56"
          />
        </div>

        <div className="text-center">
          <h2 className="font-display text-2xl leading-snug text-[#0e3b2e] md:text-3xl">{current.title}</h2>
          <p className="mt-1.5 text-xs text-[#5b7a6c]">
            {current.sectionName || 'تلاوات الشيخ أحمد عبد القادر'}
          </p>
        </div>

        <div className="w-full max-w-md">
          <input
            dir="ltr"
            type="range"
            min={0}
            max={duration || 0}
            step={0.5}
            value={Math.min(time, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            className="w-full"
          />
          <div dir="ltr" className="mt-1 flex justify-between text-[11px] tabular-nums text-[#5b7a6c]">
            <span>{fmtClock(time)}</span>
            <span>{fmtClock(duration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <button
            onClick={() => toggleFavorite(current)}
            className={`grid h-12 w-12 place-items-center rounded-full transition ${
              isFav ? 'bg-[#b9912c]/15 text-[#b9912c]' : 'text-[#0e3b2e]/45 hover:text-[#b9912c]'
            }`}
          >
            <Heart size={20} className={isFav ? 'fill-[#b9912c]' : ''} />
          </button>
          <button
            onClick={prev}
            disabled={index <= 0}
            className="grid h-12 w-12 place-items-center rounded-full text-[#0e3b2e]/65 disabled:opacity-25"
          >
            <SkipForward size={22} className="-scale-x-100" />
          </button>
          <button
            onClick={toggle}
            className="btn-gold grid h-20 w-20 place-items-center rounded-full"
          >
            {playing ? <Pause size={30} /> : <Play size={30} className="-scale-x-100" />}
          </button>
          <button
            onClick={next}
            disabled={index + 1 >= queue.length}
            className="grid h-12 w-12 place-items-center rounded-full text-[#0e3b2e]/65 disabled:opacity-25"
          >
            <SkipForward size={22} />
          </button>
          <span className="grid h-12 w-12 place-items-center rounded-full text-[#0e3b2e]/20">
            <Music4 size={20} />
          </span>
        </div>

        {error ? <p className="text-center text-xs text-[#a9820f]">{error}</p> : null}
        {!current.audioUrl ? (
          <p className="text-center text-xs text-[#a9820f]">
            لم يُرفع الملف الصوتي لهذه التلاوة بعد — يمكن إضافته من لوحة التحكم.
          </p>
        ) : null}
      </div>
    </div>
  );

  return createPortal(content, portalTarget());
}