import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BellRing,
  Check,
  Image as ImageIcon,
  Layers,
  Loader2,
  Megaphone,
  Music4,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Type,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import { db } from '../lib/db';
import { storage } from '../lib/storage';
import { useLiveShared } from '../lib/useLive';
import { useApp } from '../context/AppContext';
import { FONTS, CUSTOM_FONT_KEY, CUSTOM_FONT_FAMILY } from '../brand';

const TABS = [
  { id: 'recitations', label: 'التلاوات', icon: Music4 },
  { id: 'sections', label: 'الأقسام', icon: Layers },
  { id: 'announcements', label: 'الإعلانات', icon: Megaphone },
  { id: 'about', label: 'السيرة الذاتية', icon: UserRound },
  { id: 'appearance', label: 'الخط والمظهر', icon: Type },
  { id: 'reminders', label: 'التنبيهات', icon: BellRing },
];

function parseClock(value) {
  const raw = String(value || '').trim();
  if (!raw) return 0;
  if (raw.includes(':')) {
    const [m, s] = raw.split(':');
    return (Number(m) || 0) * 60 + (Number(s) || 0);
  }
  return Math.round(Number(raw) || 0);
}

function toClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  if (!s) return '';
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function Admin() {
  const { user, isOwner, signIn } = useApp();
  const [tab, setTab] = useState('recitations');

  if (!user) {
    return (
      <Gate
        icon={ShieldCheck}
        title="لوحة التحكم"
        text="سجّل الدخول بحساب مالك التطبيق للوصول إلى لوحة التحكم."
        action={{ label: 'تسجيل الدخول', onClick: () => signIn() }}
      />
    );
  }

  if (!isOwner) {
    return (
      <Gate
        icon={ShieldAlert}
        title="لا تملك صلاحية الوصول"
        text="هذا الحساب ليس حساب مالك التطبيق. سجّل الدخول بالحساب الذي أنشأ التطبيق لإدارة المحتوى."
        action={{ label: 'تبديل الحساب', onClick: () => signIn() }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-widest text-[#b9912c]">إدارة الموقع</p>
          <h1 className="font-display text-3xl text-[#0e3b2e]">لوحة التحكم</h1>
        </div>
        <span className="rounded-full border border-[#b9912c]/25 bg-[#b9912c]/10 px-3 py-1.5 text-[11px] text-[#8a6a14]">
          {user.email || user.displayName || 'المالك'}
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs transition ${
              tab === t.id
                ? 'bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] font-bold text-[#0a2a20]'
                : 'border border-[#0e3b2e]/12 bg-white text-[#5b7a6c]/80 hover:bg-white'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'recitations' ? <RecitationsTab /> : null}
      {tab === 'sections' ? <SectionsTab /> : null}
      {tab === 'announcements' ? <AnnouncementsTab /> : null}
      {tab === 'about' ? <AboutTab /> : null}
      {tab === 'appearance' ? <AppearanceTab /> : null}
      {tab === 'reminders' ? <RemindersAdminTab /> : null}
    </div>
  );
}

function Gate({ icon: Icon, title, text, action }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-[#b9912c]/20 bg-white p-8 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#b9912c]/12 text-[#8a6a14]">
        <Icon size={24} />
      </span>
      <h2 className="font-display mt-4 text-2xl text-[#0e3b2e]">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#5b7a6c]/70">{text}</p>
      {action ? (
        <button
          onClick={action.onClick}
          className="mt-6 rounded-full bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-6 py-3 text-sm font-bold text-[#0a2a20]"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

/* ---------------- Recitations ---------------- */

function RecitationsTab() {
  const { data: recs, loading } = useLiveShared('recitations', { order: '-createdAt' });
  const { data: sections } = useLiveShared('sections', { order: 'order' });
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const startNew = () => {
    setEditing({ title: '', sectionId: '', audioUrl: '', durationSec: 0, description: '', featured: false });
    setOpen(true);
    setMsg('');
  };

  const remove = async (rec) => {
    if (!window.confirm(`حذف «${rec.title}» نهائيًا؟`)) return;
    setBusy(true);
    try {
      await db.deleteShared('recitations', rec.id);
    } catch (e) {
      setMsg('تعذّر الحذف: ' + (e.say || e.message || ''));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#5b7a6c]/60">{recs?.length || 0} تلاوة في المكتبة</p>
        <button
          onClick={startNew}
          className="flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-4 py-2.5 text-xs font-bold text-[#0a2a20]"
        >
          <Plus size={15} /> تلاوة جديدة
        </button>
      </div>

      {msg ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{msg}</p> : null}

      {loading ? (
        <div className="h-24 animate-pulse rounded-2xl bg-white" />
      ) : recs?.length ? (
        <div className="space-y-2">
          {recs.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 rounded-2xl border border-[#0e3b2e]/10 bg-white p-3"
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                  r.audioUrl ? 'bg-[#b9912c]/15 text-[#8a6a14]' : 'bg-[#0e3b2e]/5 text-[#0e3b2e]/25'
                }`}
              >
                <Music4 size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display truncate text-base text-[#0e3b2e]">{r.title}</p>
                <p className="truncate text-[11px] text-[#5b7a6c]/60">
                  {r.sectionName || 'بدون قسم'}
                  {r.durationSec ? ` • ${toClock(r.durationSec)}` : ''}
                  {r.featured ? ' • مميّزة' : ''}
                  {!r.audioUrl ? ' • بلا صوت' : ''}
                </p>
              </div>
              <button
                onClick={() => {
                  setEditing(r);
                  setOpen(true);
                  setMsg('');
                }}
                className="grid h-9 w-9 place-items-center rounded-full text-[#b9912c]/80 hover:bg-[#0e3b2e]/10"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => remove(r)}
                disabled={busy}
                className="grid h-9 w-9 place-items-center rounded-full text-red-600/70 hover:bg-red-500/10"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[#b9912c]/25 p-10 text-center text-sm text-[#5b7a6c]/70">
          لم تُضف أي تلاوة بعد. اضغط «تلاوة جديدة» للبدء.
        </div>
      )}

      {open ? (
        <RecitationForm
          initial={editing}
          sections={sections || []}
          onClose={() => setOpen(false)}
          onSaved={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}

function RecitationForm({ initial, sections, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    sectionId: initial?.sectionId || '',
    audioUrl: initial?.audioUrl || '',
    clock: toClock(initial?.durationSec),
    description: initial?.description || '',
    featured: !!initial?.featured,
  });
  const [ready, setReady] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const pickFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const { url } = await storage.upload(file, file.name);
      set('audioUrl', url);
    } catch (e) {
      if (e.code === 'PAYLOAD_TOO_LARGE') setErr('حجم الملف كبير جدًا (الحد 25 ميجابايت).');
      else setErr(e.say || 'تعذّر رفع الملف، حاول مرة أخرى.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async () => {
    if (!form.title.trim()) {
      setErr('اكتب اسم التلاوة.');
      return;
    }
    const section = sections.find((s) => s.id === form.sectionId);
    const payload = {
      title: form.title.trim(),
      sectionId: form.sectionId || '',
      sectionName: section?.name || '',
      audioUrl: form.audioUrl.trim(),
      durationSec: parseClock(form.clock),
      description: form.description.trim(),
      featured: !!form.featured,
    };
    setReady(true);
    setErr('');
    try {
      if (initial?.id) await db.updateShared('recitations', initial.id, payload);
      else await db.insertShared('recitations', payload, undefined, { visibleTo: 'public' });
      onSaved();
    } catch (e) {
      setErr(e.say || 'تعذّر الحفظ، تحقّق من الاتصال وحاول مرة أخرى.');
    } finally {
      setReady(false);
    }
  };

  return (
    <Modal title={initial?.id ? 'تعديل التلاوة' : 'تلاوة جديدة'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="اسم التلاوة">
          <input
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="مثال: سورة الفاتحة"
            className={inputCls}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="القسم">
            <select
              value={form.sectionId}
              onChange={(e) => set('sectionId', e.target.value)}
              className={inputCls}
            >
              <option value="">بدون قسم</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="المدة (د:ث)">
            <input
              value={form.clock}
              onChange={(e) => set('clock', e.target.value)}
              placeholder="12:30"
              dir="ltr"
              className={inputCls}
            />
          </Field>
        </div>

        <Field label="الملف الصوتي">
          <div className="flex gap-2">
            <input
              value={form.audioUrl}
              onChange={(e) => set('audioUrl', e.target.value)}
              placeholder="https://… رابط mp3"
              dir="ltr"
              className={inputCls}
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-[#b9912c]/35 px-3 text-xs text-[#8a6a14] hover:bg-[#b9912c]/10 disabled:opacity-50"
            >
              {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
              رفع
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          {form.audioUrl ? (
            <audio controls src={form.audioUrl} className="mt-2 w-full" preload="none" />
          ) : (
            <p className="mt-1 text-[11px] text-[#5b7a6c]/50">
              ارفع ملفًا صوتيًا (حتى 25 ميجابايت) أو الصق رابطًا مباشرًا للملف.
            </p>
          )}
        </Field>

        <Field label="وصف مختصر (اختياري)">
          <textarea
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            rows={2}
            className={inputCls}
          />
        </Field>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-[#3b6153]">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => set('featured', e.target.checked)}
            className="h-4 w-4 accent-[#b9912c]"
          />
          إبراز التلاوة في الصفحة الرئيسية
        </label>

        {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

        <div className="flex gap-2 pt-1">
          <button
            onClick={save}
            disabled={ready}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] py-3 text-sm font-bold text-[#0a2a20] disabled:opacity-60"
          >
            {ready ? <Loader2 size={16} className="animate-spin" /> : null} حفظ
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-[#0e3b2e]/15 px-5 text-sm text-[#5b7a6c] hover:bg-[#0e3b2e]/5"
          >
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Sections ---------------- */

function SectionsTab() {
  const { data: sections } = useLiveShared('sections', { order: 'order' });
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');

  const remove = async (s) => {
    if (!window.confirm(`حذف قسم «${s.name}»؟ التلاوات المرتبطة به ستبقى بدون قسم.`)) return;
    try {
      await db.deleteShared('sections', s.id);
    } catch (e) {
      setErr(e.say || 'تعذّر الحذف.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#5b7a6c]/60">{sections?.length || 0} قسم</p>
        <button
          onClick={() => {
            setEditing({ name: '', description: '', order: (sections?.length || 0) + 1 });
            setOpen(true);
          }}
          className="flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-4 py-2.5 text-xs font-bold text-[#0a2a20]"
        >
          <Plus size={15} /> قسم جديد
        </button>
      </div>

      {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

      <div className="grid gap-2 md:grid-cols-2">
        {(sections || []).map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-3 rounded-2xl border border-[#0e3b2e]/10 bg-white p-3"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#b9912c]/12 text-[#8a6a14]">
              <Layers size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-base text-[#0e3b2e]">{s.name}</p>
              <p className="truncate text-[11px] text-[#5b7a6c]/55">{s.description || '—'}</p>
            </div>
            <button
              onClick={() => {
                setEditing(s);
                setOpen(true);
              }}
              className="grid h-9 w-9 place-items-center rounded-full text-[#b9912c]/80 hover:bg-[#0e3b2e]/10"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => remove(s)}
              className="grid h-9 w-9 place-items-center rounded-full text-red-600/70 hover:bg-red-500/10"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {!sections?.length ? (
          <p className="col-span-full rounded-2xl border border-dashed border-[#0e3b2e]/12 p-6 text-center text-sm text-[#5b7a6c]">
            لا توجد أقسام بعد.
          </p>
        ) : null}
      </div>

      {open ? (
        <SimpleForm
          title={editing?.id ? 'تعديل القسم' : 'قسم جديد'}
          fields={[
            { key: 'name', label: 'اسم القسم', placeholder: 'سور مختارة' },
            { key: 'description', label: 'وصف مختصر', placeholder: 'مختارات من أشهر السور' },
            { key: 'order', label: 'الترتيب', placeholder: '1', numeric: true },
          ]}
          initial={editing || {}}
          onClose={() => setOpen(false)}
          onSave={async (values) => {
            const payload = {
              name: String(values.name || '').trim(),
              description: String(values.description || '').trim(),
              order: Number(values.order) || 0,
            };
            if (!payload.name) throw new Error('اكتب اسم القسم.');
            if (editing?.id) await db.updateShared('sections', editing.id, payload);
            else await db.insertShared('sections', payload, undefined, { visibleTo: 'public' });
          }}
        />
      ) : null}
    </div>
  );
}

/* ---------------- Announcements ---------------- */

function AnnouncementsTab() {
  const { data: items } = useLiveShared('announcements', { order: 'order' });
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');

  const remove = async (a) => {
    if (!window.confirm('حذف هذا الإعلان؟')) return;
    try {
      await db.deleteShared('announcements', a.id);
    } catch (e) {
      setErr(e.say || 'تعذّر الحذف.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#5b7a6c]/60">{items?.length || 0} إعلان</p>
        <button
          onClick={() => {
            setEditing({ title: '', text: '', link: '', imageUrl: '', active: true, order: (items?.length || 0) + 1 });
            setOpen(true);
          }}
          className="flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-4 py-2.5 text-xs font-bold text-[#0a2a20]"
        >
          <Plus size={15} /> إعلان جديد
        </button>
      </div>

      {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

      <div className="space-y-2">
        {(items || []).map((a) => (
          <div
            key={a.id}
            className="flex items-start gap-3 rounded-2xl border border-[#0e3b2e]/10 bg-white p-3"
          >
            {a.imageUrl ? (
              <img src={a.imageUrl} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#b9912c]/12 text-[#8a6a14]">
                <Megaphone size={18} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-base text-[#0e3b2e]">{a.title || 'بدون عنوان'}</p>
              <p className="line-clamp-2 text-[11px] leading-relaxed text-[#5b7a6c]/60">{a.text}</p>
              <p className="mt-1 text-[10px] text-[#b9912c]/80">{a.active === false ? 'مخفي' : 'منشور'}</p>
            </div>
            <button
              onClick={() => {
                setEditing(a);
                setOpen(true);
              }}
              className="grid h-9 w-9 place-items-center rounded-full text-[#b9912c]/80 hover:bg-[#0e3b2e]/10"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => remove(a)}
              className="grid h-9 w-9 place-items-center rounded-full text-red-600/70 hover:bg-red-500/10"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {!items?.length ? (
          <p className="rounded-2xl border border-dashed border-[#0e3b2e]/12 p-6 text-center text-sm text-[#5b7a6c]">
            لا توجد إعلانات.
          </p>
        ) : null}
      </div>

      {open ? (
        <SimpleForm
          title={editing?.id ? 'تعديل الإعلان' : 'إعلان جديد'}
          fields={[
            { key: 'title', label: 'العنوان', placeholder: 'حفل أو درس قادم' },
            { key: 'text', label: 'النص', placeholder: 'تفاصيل الإعلان…', textarea: true },
            { key: 'link', label: 'رابط (اختياري)', placeholder: 'https://…', ltr: true },
            { key: 'imageUrl', label: 'رابط صورة (اختياري)', placeholder: 'https://…', ltr: true },
            { key: 'order', label: 'الترتيب', placeholder: '1', numeric: true },
            { key: 'active', label: 'منشور', toggle: true },
          ]}
          initial={editing || {}}
          onClose={() => setOpen(false)}
          onSave={async (values) => {
            const payload = {
              title: String(values.title || '').trim(),
              text: String(values.text || '').trim(),
              link: String(values.link || '').trim(),
              imageUrl: String(values.imageUrl || '').trim(),
              order: Number(values.order) || 0,
              active: values.active !== false,
            };
            if (!payload.text && !payload.title) throw new Error('اكتب عنوانًا أو نصًا للإعلان.');
            if (editing?.id) await db.updateShared('announcements', editing.id, payload);
            else await db.insertShared('announcements', payload, undefined, { visibleTo: 'public' });
          }}
        />
      ) : null}
    </div>
  );
}

/* ---------------- About / settings ---------------- */

function AboutTab() {
  const { data: settings } = useLiveShared('settings');
  const about = useMemo(() => (settings || []).find((s) => s.id === 'about') || null, [settings]);
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (about && !form) {
      setForm({
        text: about.text || '',
        photoUrl: about.photoUrl || '',
        whatsapp: about.whatsapp || '',
        email: about.email || '',
        facebook: about.facebook || '',
        telegram: about.telegram || '',
      });
    }
    if (!about && !form) {
      setForm({ text: '', photoUrl: '', whatsapp: '', email: '', facebook: '', telegram: '' });
    }
  }, [about, form]);

  if (!form) return <div className="h-24 animate-pulse rounded-2xl bg-white" />;

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  const uploadPhoto = async (file) => {
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const { url } = await storage.upload(file, file.name);
      set('photoUrl', url);
    } catch (e) {
      setErr(e.code === 'PAYLOAD_TOO_LARGE' ? 'حجم الصورة كبير جدًا (الحد 25 ميجابايت).' : 'تعذّر رفع الصورة.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async () => {
    setBusy(true);
    setErr('');
    try {
      await db.upsertShared('settings', { ...form, name: 'about' }, 'about', { visibleTo: 'public' });
      setSaved(true);
    } catch (e) {
      setErr(e.say || 'تعذّر الحفظ.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-[#0e3b2e]/10 bg-white p-5">
      <Field label="نبذة عن الشيخ / عن المكتبة">
        <textarea
          value={form.text}
          onChange={(e) => set('text', e.target.value)}
          rows={6}
          className={inputCls}
          placeholder="اكتب النبذة التي تظهر في صفحة «عن الشيخ»…"
        />
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#5b7a6c]/45">
          السيرة هنا تُعرض في صفحة «عن الشيخ» وفي مقتطف الصفحة الرئيسية. تنبيه «مبادرة من محبي الشيخ» يظهر
          تلقائيًا أسفل الموقع ولا يمكن حذفه.
        </p>
      </Field>

      <Field label="صورة الشيخ (اختياري)">
        <div className="flex items-center gap-3">
          {form.photoUrl ? (
            <img src={form.photoUrl} alt="" className="h-14 w-14 rounded-xl object-cover" />
          ) : (
            <span className="grid h-14 w-14 place-items-center rounded-xl bg-[#0e3b2e]/5 text-[#0e3b2e]/30">
              <ImageIcon size={18} />
            </span>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-xl border border-[#b9912c]/35 px-3 py-2 text-xs text-[#8a6a14] hover:bg-[#b9912c]/10 disabled:opacity-50"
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
      </Field>

      <div className="grid gap-3 md:grid-cols-2">
        <Field label="واتساب للتواصل">
          <input value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} dir="ltr" className={inputCls} placeholder="+201234567890" />
        </Field>
        <Field label="البريد الإلكتروني">
          <input value={form.email} onChange={(e) => set('email', e.target.value)} dir="ltr" className={inputCls} placeholder="mail@example.com" />
        </Field>
        <Field label="رابط فيسبوك">
          <input value={form.facebook} onChange={(e) => set('facebook', e.target.value)} dir="ltr" className={inputCls} placeholder="https://facebook.com/…" />
        </Field>
        <Field label="رابط تيليجرام">
          <input value={form.telegram} onChange={(e) => set('telegram', e.target.value)} dir="ltr" className={inputCls} placeholder="https://t.me/…" />
        </Field>
      </div>

      {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-6 py-3 text-sm font-bold text-[#0a2a20] disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : null} حفظ النبذة
        </button>
        {saved ? <span className="text-xs text-emerald-700">تم الحفظ ✓</span> : null}
      </div>
    </div>
  );
}

/* ---------------- Appearance / font ---------------- */

function AppearanceTab() {
  const { data: settings } = useLiveShared('settings');
  const site = useMemo(() => (settings || []).find((s) => s.id === 'site') || null, [settings]);
  const [busy, setBusy] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const [err, setErr] = useState('');

  const [uploading, setUploading] = useState(false);
  const fontFileRef = useRef(null);

  const current = site?.fontKey || FONTS[0].key;
  const customUrl = site?.customFontUrl || '';
  const customName = site?.customFontName || '';

  const uploadFont = async (file) => {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!['ttf', 'otf', 'woff', 'woff2'].includes(ext)) {
      setErr('صيغة الخط غير مدعومة. اختر ملف ttf أو otf أو woff أو woff2.');
      return;
    }
    setUploading(true);
    setErr('');
    setSavedKey('');
    try {
      const { url } = await storage.upload(file, file.name);
      await db.upsertShared(
        'settings',
        { fontKey: CUSTOM_FONT_KEY, customFontUrl: url, customFontName: file.name, name: 'site' },
        'site',
        { visibleTo: 'public' },
      );
      setSavedKey(CUSTOM_FONT_KEY);
    } catch (e) {
      if (e.code === 'PAYLOAD_TOO_LARGE') setErr('حجم ملف الخط أكبر من الحد المسموح (25 ميجابايت).');
      else setErr(e.say || 'تعذّر رفع الخط، حاول مرة أخرى.');
    } finally {
      setUploading(false);
      if (fontFileRef.current) fontFileRef.current.value = '';
    }
  };

  const removeCustom = async () => {
    setBusy(CUSTOM_FONT_KEY);
    setErr('');
    try {
      await db.upsertShared(
        'settings',
        { fontKey: FONTS[0].key, customFontUrl: '', customFontName: '', name: 'site' },
        'site',
        { visibleTo: 'public' },
      );
      setSavedKey(FONTS[0].key);
    } catch (e) {
      setErr(e.say || 'تعذّر إزالة الخط.');
    } finally {
      setBusy('');
    }
  };

  const choose = async (key) => {
    setBusy(key);
    setErr('');
    setSavedKey('');
    try {
      await db.upsertShared('settings', { fontKey: key, name: 'site' }, 'site', { visibleTo: 'public' });
      setSavedKey(key);
    } catch (e) {
      setErr(e.say || 'تعذّر حفظ الخط.');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-[#0e3b2e]/10 bg-white p-5">
        <h3 className="font-display text-xl text-[#0e3b2e]">خط الموقع</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#5b7a6c]/60">
          اختر الخط الذي يظهر به الموقع بالكامل للزوار — يُطبَّق فورًا على كل الصفحات.
        </p>

        {err ? <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {FONTS.map((f) => {
            const active = current === f.key;
            return (
              <button
                key={f.key}
                onClick={() => choose(f.key)}
                disabled={busy === f.key}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-right transition ${
                  active
                    ? 'border-[#b9912c]/60 bg-[#b9912c]/10'
                    : 'border-[#0e3b2e]/12 bg-white/70 hover:border-[#b9912c]/30 hover:bg-white'
                }`}
              >
                <span className="min-w-0">
                  <span
                    className="block text-lg text-[#0e3b2e]"
                    style={{ fontFamily: f.display }}
                  >
                    {f.label}
                  </span>
                  <span className="mt-1 block text-[11px] text-[#5b7a6c]/55">{f.note}</span>
                  <span
                    className="mt-2 block truncate text-[11px] text-[#b9912c]/70"
                    style={{ fontFamily: f.body }}
                  >
                    بسم الله الرحمن الرحيم
                  </span>
                </span>
                <span className="shrink-0">
                  {busy === f.key ? (
                    <Loader2 size={16} className="animate-spin text-[#8a6a14]" />
                  ) : active || savedKey === f.key ? (
                    <Check size={18} className="text-[#8a6a14]" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* خط من جهاز المالك */}
      <div className="rounded-3xl border border-[#0e3b2e]/10 bg-white p-5">
        <h3 className="font-display text-xl text-[#0e3b2e]">خط من جهازك</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#5b7a6c]">
          ارفع ملف خط عربي من جهازك (ttf / otf / woff / woff2)، وسيظهر به الموقع كاملًا لجميع الزوار. مفيد
          إذا كان لديك خط مصحفي أو خط خاص يعجبك.
        </p>

        {customUrl ? (
          <div className="mt-4 rounded-2xl border border-[#b9912c]/40 bg-[#fffdf6] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[11px] text-[#8a6a14]">
                  <Type size={13} /> {current === CUSTOM_FONT_KEY ? 'مُطَبَّق الآن على الموقع' : 'خط مرفوع'}
                </p>
                <p className="mt-1 truncate text-sm text-[#0e3b2e]">{customName || 'خط مخصص'}</p>
              </div>
              <div className="flex items-center gap-2">
                {current === CUSTOM_FONT_KEY ? null : (
                  <button
                    onClick={() => choose(CUSTOM_FONT_KEY)}
                    disabled={busy === CUSTOM_FONT_KEY}
                    className="rounded-xl bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-3 py-2 text-xs font-bold text-[#0a2a20] disabled:opacity-60"
                  >
                    استخدم هذا الخط
                  </button>
                )}
                <button
                  onClick={removeCustom}
                  disabled={busy === CUSTOM_FONT_KEY}
                  className="flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs text-red-600 hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 size={13} /> إزالة
                </button>
              </div>
            </div>
            <p
              className="mt-3 truncate border-t border-[#b9912c]/25 pt-3 text-lg text-[#0e3b2e]"
              style={{ fontFamily: `'${CUSTOM_FONT_FAMILY}', 'Tajawal', sans-serif` }}
            >
              بسم الله الرحمن الرحيم — تلاوات الشيخ أحمد عبد القادر
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => fontFileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-xl border border-[#b9912c]/50 bg-white px-4 py-2.5 text-xs text-[#8a6a14] transition hover:bg-[#fffdf6] disabled:opacity-50"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {customUrl ? 'رفع خط آخر' : 'ارفع خطًا من الجهاز'}
          </button>
          <input
            ref={fontFileRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
            className="hidden"
            onChange={(e) => uploadFont(e.target.files?.[0])}
          />
          <p className="text-[11px] text-[#5b7a6c]">الحد الأقصى 25 ميجابايت.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Reminder settings ---------------- */

function RemindersAdminTab() {
  const { data: settings } = useLiveShared('settings');
  const site = useMemo(() => (settings || []).find((s) => s.id === 'site') || null, [settings]);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (form) return;
    setForm({
      reminderTitle: site?.reminderTitle || 'نورٌ لقلبك 🤲',
      reminderBody: site?.reminderBody || 'تلاوة اليوم بانتظارك — لحظة ذكرٍ تُنير يومك.',
      reminderTime: site?.reminderTime || '06:00',
    });
  }, [site, form]);

  if (!form) return <div className="h-24 animate-pulse rounded-2xl bg-white" />;

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  const save = async () => {
    setBusy(true);
    setErr('');
    try {
      await db.upsertShared(
        'settings',
        {
          reminderTitle: String(form.reminderTitle || '').trim(),
          reminderBody: String(form.reminderBody || '').trim(),
          reminderTime: form.reminderTime || '06:00',
          name: 'site',
        },
        'site',
        { visibleTo: 'public' },
      );
      setSaved(true);
    } catch (e) {
      setErr(e.say || 'تعذّر الحفظ.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-[#0e3b2e]/10 bg-white p-5">
      <div>
        <h3 className="font-display text-xl text-[#0e3b2e]">التنبيه الإيماني اليومي</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#5b7a6c]/60">
          هذا هو النص الذي يصل للزائر في إشعاره اليومي، والوقت المقترح افتراضيًا. كل زائر يستطيع تغيير وقته
          من صفحة «التنبيهات»، والإشعار يصل حتى لو كان التطبيق مغلقًا.
        </p>
      </div>

      <Field label="عنوان الإشعار">
        <input
          value={form.reminderTitle}
          onChange={(e) => set('reminderTitle', e.target.value)}
          placeholder="نورٌ لقلبك"
          className={inputCls}
        />
      </Field>

      <Field label="نص الإشعار">
        <textarea
          value={form.reminderBody}
          onChange={(e) => set('reminderBody', e.target.value)}
          rows={3}
          placeholder="تلاوة اليوم بانتظارك…"
          className={inputCls}
        />
      </Field>

      <Field label="الوقت المقترح (24 ساعة)">
        <input
          type="time"
          dir="ltr"
          value={form.reminderTime}
          onChange={(e) => set('reminderTime', e.target.value)}
          className={inputCls}
        />
      </Field>

      {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] px-6 py-3 text-sm font-bold text-[#0a2a20] disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : null} حفظ إعدادات التنبيه
        </button>
        {saved ? <span className="text-xs text-emerald-700">تم الحفظ ✓</span> : null}
      </div>

      <p className="rounded-xl border border-[#b9912c]/20 bg-[#b9912c]/[0.06] px-3 py-2 text-[11px] leading-relaxed text-[#3b6153]/75">
        ملاحظة: الإشعارات تعمل في الموقع المنشور بعد تثبيته على الشاشة الرئيسية، ولا تعمل داخل معاينة المحرر.
        الاختبار المباشر متاح من صفحة «التنبيهات» في الموقع.
      </p>
    </div>
  );
}

/* ---------------- Shared bits ---------------- */

const inputCls =
  'w-full rounded-xl border border-[#0e3b2e]/12 bg-white px-3 py-2.5 text-sm text-[#0e3b2e] placeholder:text-[#0e3b2e]/25 focus:border-[#b9912c]/50 focus:outline-none';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] text-[#5b7a6c]/70">{label}</span>
      {children}
    </label>
  );
}

function Modal({ title, onClose, children }) {
  const el = document.getElementById('app-shell') || document.body;
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm md:items-center md:p-6"
      style={{ height: 'var(--visual-height, 100dvh)' }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#b9912c]/20 bg-[#fffdf6] p-5 md:rounded-3xl"
        style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 2rem)' }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl text-[#0e3b2e]">{title}</h3>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full text-[#5b7a6c] hover:bg-[#0e3b2e]/10"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    el,
  );
}

function SimpleForm({ title, fields, initial, onClose, onSave }) {
  const [values, setValues] = useState(() => {
    const v = {};
    fields.forEach((f) => {
      v[f.key] = initial[f.key] !== undefined && initial[f.key] !== null ? initial[f.key] : f.toggle ? true : '';
    });
    return v;
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    setBusy(true);
    setErr('');
    try {
      await onSave(values);
      onClose();
    } catch (e) {
      setErr(e.say || e.message || 'تعذّر الحفظ.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-3">
        {fields.map((f) => (
          <Field key={f.key} label={f.label}>
            {f.toggle ? (
              <label className="flex items-center gap-2 text-sm text-[#3b6153]">
                <input
                  type="checkbox"
                  checked={values[f.key] !== false}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.checked }))}
                  className="h-4 w-4 accent-[#b9912c]"
                />
                يظهر في الموقع
              </label>
            ) : f.textarea ? (
              <textarea
                rows={3}
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className={inputCls}
              />
            ) : (
              <input
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                dir={f.ltr ? 'ltr' : undefined}
                inputMode={f.numeric ? 'numeric' : undefined}
                className={inputCls}
              />
            )}
          </Field>
        ))}

        {err ? <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-600">{err}</p> : null}

        <div className="flex gap-2 pt-1">
          <button
            onClick={submit}
            disabled={busy}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#f6e0a0] to-[#c39b21] py-3 text-sm font-bold text-[#0a2a20] disabled:opacity-60"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : null} حفظ
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-[#0e3b2e]/15 px-5 text-sm text-[#5b7a6c] hover:bg-[#0e3b2e]/5"
          >
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  );
}