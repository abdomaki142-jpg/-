import { Heart, Music4, Play } from 'lucide-react';
import { fmtClock } from '../context/PlayerContext';

export default function RecitationRow({ rec, onPlay, isFavorite, onToggleFavorite }) {
  const disabled = !rec.audioUrl;

  return (
    <div className="group card-soft flex items-center gap-3 rounded-2xl p-2.5 transition hover:border-[#b9912c]/45 hover:shadow-[0_20px_40px_-32px_rgba(14,59,46,0.8)] md:p-3">
      <button
        onClick={onPlay}
        disabled={disabled}
        title={disabled ? 'لم يُرفع الملف الصوتي بعد' : 'تشغيل'}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${
          disabled
            ? 'cursor-not-allowed bg-[#0e3b2e]/5 text-[#0e3b2e]/25'
            : 'btn-gold text-[#08301f] hover:scale-105'
        }`}
      >
        {disabled ? <Music4 size={18} /> : <Play size={18} className="translate-x-[1px]" />}
      </button>

      <div className="min-w-0 flex-1">
        <h3 className="font-display truncate text-[17px] leading-snug text-[#0e3b2e]">{rec.title}</h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5b7a6c]">
          {rec.sectionName ? <span>{rec.sectionName}</span> : null}
          {rec.durationSec ? (
            <span className="tabular-nums">
              {rec.sectionName ? '• ' : ''}
              {fmtClock(rec.durationSec)}
            </span>
          ) : null}
          {disabled ? <span className="text-[#a9820f]">• بدون ملف صوتي</span> : null}
        </div>
      </div>

      <button
        onClick={onToggleFavorite}
        title={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-[#b9912c]/10"
      >
        <Heart
          size={18}
          className={
            isFavorite
              ? 'fill-[#b9912c] text-[#b9912c]'
              : 'text-[#0e3b2e]/25 group-hover:text-[#b9912c]/70'
          }
        />
      </button>
    </div>
  );
}