import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  Check,
  Headphones,
  Heart,
  Info,
  Layers,
  Play,
  Quote,
  Radio,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useLiveShared } from '../lib/useLive';
import { db } from '../lib/db';
import { usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import RecitationRow from '../components/RecitationRow';
import { LOGO_URL, PHOTO_URL, DISCLAIMER } from '../brand';
import { dailyLightFor } from '../content/daily';

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function Ornament({ className = '' }) {
  return (
    <svg viewBox="0 0 220 20" className={className} aria-hidden="true" fill="none">
      <path d="M0 10h78" stroke="currentColor" strokeOpacity=".45" strokeWidth="1" />
      <path d="M142 10h78" stroke="currentColor" strokeOpacity=".45" strokeWidth="1" />
      <path d="M110 3l7 7-7 7-7-7 7-7z" fill="currentColor" fillOpacity=".55" />
      <circle cx="92" cy="10" r="2.4" fill="currentColor" fillOpacity=".5" />
      <circle cx="128" cy="10" r="2.4" fill="currentColor" fillOpacity=".5" />
    </svg>
  );
}

export default function Home() {
  const { data: recitations } = useLiveShared('recitations', { order: '-createdAt' });
  const { data: sections } = useLiveShared('sections', { order: 'order' });
  const { data: announcements } = useLiveShared('announcements', { order: 'order' });
  const { favorites, toggleFavorite, isOwner } = useApp();
  const { playQueue } = usePlayer();
  const [copied, setCopied] = useState(false);
  const light = useMemo(() => dailyLightFor(), []);

  const playable = useMemo(() => (recitations || []).filter((r) => r.audioUrl), [recitations]);
  const featured = useMemo(() => {
    const f = playable.filter((r) => r.featured);
    return (f.length ? f : playable).slice(0, 5);
  }, [playable]);

  const activeAnn = useMemo(
    () => (announcements || []).filter((a) => a.active !== false),
    [announcements],
  );

  const [plays, setPlays] = useState(0);
  useEffect(() => {
    let alive = true;
    db.sumShared('recitations', 'plays')
      .then((v) => {
        if (alive) setPlays(Math.round(Number(v) || 0));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [recitations?.length]);

  const shareApp = async () => {
    const url = import.meta.env.VITE_APP_URL || window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (e) {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* ============ البطل ============ */}
      <section className="card-surface relative overflow-hidden rounded-[2.25rem]">
        <div className="ornament-field pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#f0d894]/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-[#125d46]/10 blur-3xl" />

        <div className="relative grid items-center gap-9 p-6 md:grid-cols-[1.1fr_.9fr] md:p-11">
          <div className="rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#b9912c]/45 bg-white/80 px-3.5 py-1.5 text-[11px] font-medium text-[#8a6a14] shadow-sm">
              <Sparkles size={13} /> مبادرة من محبي الشيخ
            </span>

            <h1 className="hero-title mt-5 text-[2.6rem] leading-[1.35] text-[#0e3b2e] md:text-[4.1rem]">
              تلاوات
              <br className="hidden md:block" />
              <span className="gold-text"> الشيخ أحمد عبد القادر</span>
            </h1>

            <Ornament className="mt-4 h-4 w-44 text-[#b9912c]" />

            <p className="mt-4 max-w-xl text-sm leading-8 text-[#3b6153] md:text-base">
              مكتبة صوتية تجمع تلاواته في مكان واحد؛ استمع في أي وقت، ابحث عن السورة التي تريدها، واحفظ ما
              يُلامس قلبك في مفضلتك لتعود إليه بضغطة واحدة.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link
                to="/library"
                className="btn-ink flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
              >
                <Play size={16} className="-scale-x-100" /> ابدأ الاستماع
              </Link>
              <button
                onClick={() => playable.length && playQueue(shuffle(playable), 0)}
                disabled={!playable.length}
                className="btn-ghost flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium disabled:opacity-40"
              >
                <Radio size={16} /> إذاعة عشوائية
              </button>
              <Link
                to="/reminders"
                className="flex items-center gap-2 rounded-full border border-[#0e3b2e]/15 bg-white/70 px-4 py-3 text-xs text-[#0e3b2e] transition hover:border-[#0e3b2e]/35"
              >
                <BellRing size={15} /> التنبيه اليومي
              </Link>
              {isOwner ? (
                <Link
                  to="/admin"
                  className="flex items-center gap-2 rounded-full border border-[#b9912c]/45 bg-white/70 px-4 py-3 text-xs text-[#8a6a14] transition hover:bg-white"
                >
                  <ShieldCheck size={15} /> لوحة التحكم
                </Link>
              ) : null}
            </div>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-2.5">
              <Stat label="تلاوة" value={recitations?.length || 0} icon={Headphones} />
              <Stat label="قسم" value={sections?.length || 0} icon={Layers} />
              <Stat label="استماع" value={plays} icon={Play} />
            </div>
          </div>

          {/* صورة الشيخ داخل قوس المحراب */}
          <div className="relative mx-auto w-full max-w-[19rem] rise" style={{ animationDelay: '140ms' }}>
            <div className="absolute inset-x-6 top-4 h-full rounded-t-full border border-[#b9912c]/35" />
            <div className="absolute inset-x-2 top-2 h-full rounded-t-full border border-[#125d46]/15" />
            <div className="relative float-slow overflow-hidden rounded-t-full rounded-b-[2rem] border border-[#b9912c]/50 bg-[#fffdf6] p-1.5 shadow-[0_36px_70px_-40px_rgba(14,59,46,0.55)]">
              <img
                src={LOGO_URL}
                alt="الشيخ أحمد عبد القادر"
                className="aspect-[4/5] w-full rounded-t-full rounded-b-[1.7rem] object-cover"
                loading="eager"
              />
            </div>
            <div className="mt-4 text-center">
              <p className="font-display text-lg text-[#0e3b2e]">الشيخ أحمد عبد القادر</p>
              <p className="mt-0.5 text-[10px] tracking-[0.22em] text-[#b9912c]">قارئ ومُقرئ</p>
            </div>
          </div>
        </div>
      </section>

      {/* تنبيه المبادرة */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#b9912c]/30 bg-[#fffdf6] px-4 py-3.5">
        <Info size={17} className="mt-0.5 shrink-0 text-[#b9912c]" />
        <p className="text-[12px] leading-relaxed text-[#3b6153]">{DISCLAIMER}</p>
      </div>

      {/* ============ نور اليوم ============ */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#b9912c]/35 bg-gradient-to-bl from-[#fffdf6] via-[#fdf6e6] to-[#f6ecd4]">
        <div className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-[#b9912c]/25" />
        <div className="pointer-events-none absolute inset-0 arabesque opacity-40" />
        <div className="relative grid gap-6 p-7 md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#125d46] px-3 py-1 text-[11px] text-[#f6e2a8]">
                <Sparkles size={13} /> نور اليوم
              </span>
              <span className="text-[10px] tracking-widest text-[#8a6a14]">{light.kind}</span>
            </div>
            <p className="ayah-text mt-5 text-[1.6rem] leading-[2.1] text-[#0e3b2e] md:text-[2.1rem]">
              {light.text}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#b9912c]/35" />
              <p className="shrink-0 text-xs text-[#8a6a14]">{light.source}</p>
            </div>
          </div>
          <button
            onClick={shareApp}
            className="btn-ghost flex shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[11px]"
          >
            {copied ? <Check size={14} /> : <Share2 size={14} />} {copied ? 'تم نسخ الرابط' : 'شارك التطبيق'}
          </button>
        </div>
      </section>

      {/* ============ الإعلانات ============ */}
      {activeAnn.length ? (
        <section className="space-y-3">
          {activeAnn.slice(0, 3).map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-3 overflow-hidden rounded-2xl border border-[#b9912c]/35 bg-white p-4 md:flex-row md:items-center"
            >
              {a.imageUrl ? (
                <img
                  src={a.imageUrl}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-[#b9912c]/35"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#f6ecd4] text-[#8a6a14]">
                  <Quote size={20} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                {a.title ? <p className="font-display text-base text-[#0e3b2e]">{a.title}</p> : null}
                {a.text ? <p className="text-sm leading-relaxed text-[#3b6153]">{a.text}</p> : null}
              </div>
              {a.link ? (
                <a
                  href={a.link}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost shrink-0 rounded-full px-4 py-2 text-xs"
                >
                  التفاصيل
                </a>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}

      {/* ============ الأقسام ============ */}
      <section>
        <SectionHead title="الأقسام" subtitle="تصفّح التلاوات حسب القسم" to="/library" cta="كل المكتبة" />
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {(sections || []).map((s, i) => {
            const count = (recitations || []).filter((r) => r.sectionId === s.id).length;
            return (
              <Link
                key={s.id}
                to={`/library?section=${s.id}`}
                className="card-soft group relative overflow-hidden rounded-[1.4rem] p-4 transition hover:-translate-y-0.5 hover:border-[#b9912c]/50 rise"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-l from-transparent via-[#c9a227] to-transparent opacity-0 transition group-hover:opacity-100" />
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#125d46] to-[#0b3d2d] text-[#f6e2a8] shadow-[0_14px_24px_-16px_rgba(11,61,45,0.9)]">
                  <Layers size={18} />
                </span>
                <p className="font-display mt-3.5 text-base leading-snug text-[#0e3b2e]">{s.name}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#5b7a6c]">
                  {s.description || 'قسم من التلاوات'}
                </p>
                <p className="mt-2.5 text-[11px] font-medium text-[#8a6a14]">{count} تلاوة</p>
              </Link>
            );
          })}
          {!sections?.length ? (
            <p className="col-span-full rounded-2xl border border-dashed border-[#b9912c]/40 bg-white/60 p-6 text-center text-sm text-[#5b7a6c]">
              لا توجد أقسام بعد.
            </p>
          ) : null}
        </div>
      </section>

      {/* ============ أحدث التلاوات ============ */}
      <section>
        <SectionHead title="أحدث التلاوات" subtitle="اختيارات من المكتبة" to="/library" cta="عرض الكل" />
        <div className="mt-5 space-y-2.5">
          {featured.length ? (
            featured.map((rec, i) => (
              <RecitationRow
                key={rec.id}
                rec={rec}
                onPlay={() => playQueue(featured, i)}
                isFavorite={!!favorites[rec.id]}
                onToggleFavorite={() => toggleFavorite(rec)}
              />
            ))
          ) : (
            <EmptyLibrary isOwner={isOwner} />
          )}
        </div>
      </section>

      {/* ============ عن الشيخ ============ */}
      <section className="card-surface overflow-hidden rounded-[2.25rem]">
        <div className="grid gap-0 md:grid-cols-[300px_1fr]">
          <div className="portrait-stage relative flex items-end justify-center overflow-hidden border-l border-[#b9912c]/20">
            <div className="pointer-events-none absolute inset-0 arabesque opacity-40" />
            <img
              src={PHOTO_URL}
              alt="الشيخ أحمد عبد القادر"
              className="relative h-72 w-full object-contain object-bottom md:h-80"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div className="p-6 md:p-9">
            <p className="text-[11px] tracking-[0.28em] text-[#b9912c]">عن الشيخ</p>
            <h2 className="font-display mt-2 text-2xl text-[#0e3b2e] md:text-3xl">الشيخ أحمد عبد القادر</h2>
            <Ornament className="mt-3 h-4 w-36 text-[#b9912c]" />
            <p className="mt-4 text-sm leading-8 text-[#3b6153]">
              قارئ ومُقرئ، نُقدّم هنا مجموعة من تلاواته محبّةً فيه وخدمةً لكتاب الله. التطبيق مبادرة من محبيه،
              وليس صادرًا عنه رسميًا.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/about" className="btn-ink rounded-full px-5 py-2.5 text-xs font-bold">
                السيرة والتواصل
              </Link>
              <Link
                to="/favorites"
                className="flex items-center gap-2 rounded-full border border-[#0e3b2e]/15 bg-white px-4 py-2.5 text-xs text-[#0e3b2e] transition hover:border-[#0e3b2e]/40"
              >
                <Heart size={14} /> مفضلتي
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#0e3b2e]/10 bg-white/85 px-3 py-3 text-center shadow-[0_14px_28px_-24px_rgba(14,59,46,0.7)]">
      <Icon size={15} className="mx-auto text-[#b9912c]" />
      <p className="mt-1.5 text-lg font-bold tabular-nums leading-none text-[#0e3b2e]">{value}</p>
      <p className="mt-1 text-[10px] text-[#5b7a6c]">{label}</p>
    </div>
  );
}

export function SectionHead({ title, subtitle, to, cta }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl text-[#0e3b2e] md:text-[1.8rem]">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs text-[#5b7a6c]">{subtitle}</p> : null}
        <div className="mt-2 h-px w-16 bg-gradient-to-l from-[#c9a227] to-transparent" />
      </div>
      {to ? (
        <Link
          to={to}
          className="shrink-0 rounded-full border border-[#b9912c]/40 px-3.5 py-1.5 text-xs text-[#8a6a14] transition hover:bg-white"
        >
          {cta}
        </Link>
      ) : null}
    </div>
  );
}

export function EmptyLibrary({ isOwner }) {
  return (
    <div className="rounded-[1.6rem] border border-dashed border-[#b9912c]/45 bg-white/70 p-9 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f6ecd4] text-[#8a6a14]">
        <Headphones size={24} />
      </span>
      <p className="font-display mt-4 text-lg text-[#0e3b2e]">المكتبة جاهزة… بانتظار أول تلاوة</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#5b7a6c]">
        {isOwner
          ? 'أضف تلاوات الشيخ من لوحة التحكم: ارفع ملفًا صوتيًا أو الصق رابطًا، وستظهر هنا فورًا.'
          : 'لم تُضف التلاوات بعد. تفضّل بزيارة المكتبة قريبًا.'}
      </p>
      {isOwner ? (
        <Link to="/admin" className="btn-gold mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold">
          <ShieldCheck size={16} /> إضافة تلاوة
        </Link>
      ) : (
        <Link to="/library" className="btn-ghost mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm">
          <Search size={16} /> استعراض المكتبة
        </Link>
      )}
    </div>
  );
}