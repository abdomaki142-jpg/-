import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';import {
  CalendarDays,
  Check,
  Loader2,
  LogIn,
  MessageCircle,
  Pencil,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import { db } from '../lib/db';
import { storage } from '../lib/storage';
import { share } from '../lib/share';
import { useLiveShared } from '../lib/useLive';
import { usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import RecitationRow from '../components/RecitationRow';
import { Ornament } from './Home';

// بيانات المطوّر للتواصل
const DEV_NAME = 'عبدو مكي';
const DEV_PHONE = '201112445685';
const DEV_PHONE_DISPLAY = '0111 244 5685';

function fmtDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  } catch (e) {
    return d.toLocaleDateString();
  }
}

export default function Profile() {
  const { user, favorites, toggleFavorite, signIn, isOwner } = useApp();
  const { data: recitations } = useLiveShared('recitations', { order: '-createdAt' });
  const { playQueue } = usePlayer();

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let alive = true;
    if (!user) {
      setProfile(null);
      return () => {
        alive = false;
      };
    }
    (async () => {
      try {
        let row = await db.get('profiles', 'me');
        if (!row) {
          row = await db.insert(
            'profiles',
            {
              displayName: user.displayName || '',
              photoUrl: user.avatarUrl || '',
              joinedAt: new Date().toISOString(),
            },
            'me',
          );
        }
        if (alive) setProfile(row);
      } catch (e) {
        if (alive) setProfile({ joinedAt: new Date().toISOString() });
      }
    })();
    return () => {
      alive = false;
    };
  }, [user?.id]);

  const saved = useMemo(() => {
    const byId = {};
    (recitations || []).forEach((r) => {
      byId[r.id] = r;
    });
    return Object.keys(favorites || {})
      .map((id) => byId[id] || favorites[id])
      .filter(Boolean);
  }, [favorites, recitations]);

  const queue = useMemo(() => saved.filter((r) => r.audioUrl), [saved]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md card-surface rounded-[1.9rem] p-9 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#f6ecd4] text-[#8a6a14]">
          <UserRound size={26} />
        </span>
        <h1 className="font-display mt-4 text-2xl text-[#0e3b2e]">حسابك في التطبيق</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5b7a6c]">
          سجّل الدخول لتظهر لك صفحتك الشخصية: اسمك وصورتك، تاريخ انضمامك، والتلاوات التي حفظتها في المفضلة.
        </p>
        <button onClick={() => signIn()} className="btn-ink mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold">
          <LogIn size={16} /> تسجيل الدخول
        </button>
      </div>
    );
  }

  const name = profile?.displayName || user.displayName || user.email || 'مستمع';
  const photo = profile?.photoUrl || user.avatarUrl || '';
  const joined = fmtDate(profile?.joinedAt);

  return (
    <div className="space-y-6">
      {/* بطاقة الحساب */}
      <section className="card-surface relative overflow-hidden rounded-[2.1rem]">
        <div className="ornament-field pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#f0d894]/40 blur-3xl" />
        <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-9">
          <div className="relative mx-auto shrink-0 md:mx-0">
            <div className="absolute -inset-1.5 rounded-full border border-[#b9912c]/45" />
            {photo ? (
              <img
                src={photo}
                alt={name}
                className="h-28 w-28 rounded-full object-cover ring-4 ring-white"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span className="grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-[#125d46] to-[#0b3d2d] text-4xl font-bold text-[#f6e2a8] ring-4 ring-white">
                {String(name).trim().charAt(0)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 text-center md:text-right">
            <p className="text-[11px] tracking-[0.28em] text-[#b9912c]">حسابي</p>
            <h1 className="font-display mt-1 truncate text-3xl text-[#0e3b2e]">{name}</h1>
            {user.email ? <p className="mt-1 truncate text-xs text-[#5b7a6c]">{user.email}</p> : null}
            <Ornament className="mx-auto mt-3 h-4 w-36 text-[#b9912c] md:mx-0" />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0e3b2e]/12 bg-white px-3.5 py-2 text-[11px] text-[#3b6153]">
                <CalendarDays size={14} className="text-[#b9912c]" />
                {joined ? `انضم في ${joined}` : 'عضو في المكتبة'}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0e3b2e]/12 bg-white px-3.5 py-2 text-[11px] text-[#3b6153]">
                <Sparkles size={14} className="text-[#b9912c]" /> {saved.length} تلاوة في المفضلة
              </span>
              {isOwner ? (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full border border-[#b9912c]/50 bg-white px-3.5 py-2 text-[11px] text-[#8a6a14]"
                >
                  <ShieldCheck size={14} /> لوحة التحكم
                </Link>
              ) : null}
              <button
                onClick={() => {
                  setEditing(true);
                  setErr('');
                }}
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px]"
              >
                <Pencil size={13} /> تعديل الملف
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* المفضلة */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-[#0e3b2e]">السور التي حفظتها</h2>
            <p className="mt-1 text-xs text-[#5b7a6c]">كل تلاوة أضفتها إلى مفضلتك تجدها هنا</p>
            <div className="mt-2 h-px w-16 bg-gradient-to-l from-[#c9a227] to-transparent" />
          </div>
          <Link
            to="/library"
            className="shrink-0 rounded-full border border-[#b9912c]/40 px-3.5 py-1.5 text-xs text-[#8a6a14] transition hover:bg-white"
          >
            أضف المزيد
          </Link>
        </div>

        <div className="mt-4 space-y-2.5">
          {saved.length ? (
            saved.map((rec) => {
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
            })
          ) : (
            <div className="rounded-[1.7rem] border border-dashed border-[#b9912c]/45 bg-white/70 p-8 text-center">
              <p className="font-display text-lg text-[#0e3b2e]">لم تحفظ تلاوة بعد</p>
              <p className="mt-2 text-sm text-[#5b7a6c]">
                اضغط على القلب بجانب أي تلاوة في المكتبة، وستظهر هنا في صفحتك.
              </p>
              <Link to="/library" className="btn-gold mt-5 inline-block rounded-full px-5 py-2.5 text-sm font-bold">
                تصفّح المكتبة
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* التواصل مع المطور */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[#b9912c]/40 bg-gradient-to-bl from-[#fffdf6] via-[#fdf6e6] to-[#f5ebd2] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-[#b9912c]/25" />
        <div className="pointer-events-none absolute inset-0 arabesque opacity-40" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[11px] tracking-[0.24em] text-[#8a6a14]">
              <MessageCircle size={14} /> للتواصل مع المطوّر
            </p>
            <h2 className="font-display mt-2 text-2xl text-[#0e3b2e]">{DEV_NAME}</h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#3b6153]">
              لأي اقتراح، أو إضافة تلاوات، أو مشكلة في التطبيق — تواصل معي مباشرة على واتساب.
            </p>
            <p dir="ltr" className="mt-2 text-sm font-bold tabular-nums text-[#0e3b2e]">
              {DEV_PHONE_DISPLAY}
            </p>
          </div>
          <button
            onClick={() =>
              share.whatsapp(DEV_PHONE, `السلام عليكم ${DEV_NAME}، أتواصل معك بخصوص تطبيق تلاوات الشيخ أحمد عبد القادر.`)
            }
            className="btn-ink inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
          >
            <MessageCircle size={17} /> تواصل على واتساب
          </button>
        </div>
      </section>

      {editing ? (
        <EditProfile
          initial={{ displayName: name, photoUrl: photo, joinedAt: profile?.joinedAt || '' }}
          onClose={() => setEditing(false)}
          onSaved={(row) => {
            setProfile((p) => ({ ...(p || {}), ...row }));
            setEditing(false);
          }}
          onError={setErr}
          err={err}
        />
      ) : null}
    </div>
  );
}

function EditProfile({ initial, onClose, onSaved, onError, err }) {
  const [name, setName] = useState(initial.displayName || '');
  const [photoUrl, setPhotoUrl] = useState(initial.photoUrl || '');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const el = typeof document !== 'undefined' ? document.getElementById('app-shell') || document.body : null;

  const uploadPhoto = async (file) => {
    if (!file) return;
    setUploading(true);
    onError('');
    try {
      const { url } = await storage.upload(file, file.name, { private: true });
      setPhotoUrl(url);
    } catch (e) {
      onError(e.code === 'PAYLOAD_TOO_LARGE' ? 'حجم الصورة كبير جدًا (الحد 25 ميجابايت).' : 'تعذّر رفع الصورة.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async () => {
    setBusy(true);
    onError('');
    try {
      const row = await db.upsert(
        'profiles',
        { displayName: name.trim(), photoUrl, joinedAt: initial.joinedAt || new Date().toISOString() },
        'me',
      );
      onSaved({ displayName: name.trim(), photoUrl, ...(row || {}) });
    } catch (e) {
      onError(e.say || 'تعذّر الحفظ، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  if (!el) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[75] flex items-end justify-center bg-[#0e3b2e]/45 backdrop-blur-sm md:items-center md:p-6"
      style={{ height: 'var(--visual-height, 100dvh)' }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#b9912c]/35 bg-[#fffdf6] p-5 md:rounded-3xl"
        style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 2rem)' }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl text-[#0e3b2e]">تعديل ملفي</h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-[#5b7a6c] hover:bg-[#0e3b2e]/5">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[11px] text-[#5b7a6c]">الاسم</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسمك"
              className="w-full rounded-xl border border-[#0e3b2e]/15 bg-white px-3 py-2.5 text-sm text-[#0e3b2e] placeholder:text-[#5b7a6c]/60 focus:border-[#b9912c] focus:outline-none"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-[11px] text-[#5b7a6c]">صورتك</span>
            <div className="flex items-center gap-3">
              {photoUrl ? (
                <img src={photoUrl} alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-[#b9912c]/40" />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#f6ecd4] text-[#8a6a14]">
                  <UserRound size={20} />
                </span>
              )}
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="btn-ghost flex items-center gap-2 rounded-xl px-3 py-2 text-xs disabled:opacity-50"
              >
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} رفع صورة
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => uploadPhoto(e.target.files?.[0])}
              />
            </div>
          </div>

          {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

          <div className="flex gap-2 pt-1">
            <button
              onClick={save}
              disabled={busy}
              className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} حفظ
            </button>
            <button onClick={onClose} className="rounded-xl border border-[#0e3b2e]/15 px-5 text-sm text-[#3b6153]">
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>,
    el,
  );
}

