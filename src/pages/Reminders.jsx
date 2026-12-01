import { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  BellOff,
  BookOpen,
  CheckCircle2,
  Info,
  Loader2,
  Send,
  Smartphone,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { push } from '../lib/push';
import { useSite } from '../hooks/useSite';
import { dailyLightFor, DEFAULT_REMINDER } from '../content/daily';
import { SectionHead, Ornament } from './Home';

function nextOccurrence(time) {
  const [h, m] = String(time || '06:00')
    .split(':')
    .map((n) => Number(n) || 0);
  const at = new Date();
  at.setHours(h, m, 0, 0);
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
  return at;
}

function diagnoseOnce() {
  try {
    return push.diagnose();
  } catch (e) {
    return { supported: false, installed: false, ios: false, canSchedule: false, reason: 'unsupported', hint: '' };
  }
}

async function ensureSubscribed() {
  const d = diagnoseOnce();
  if (!d.supported) {
    return {
      ok: false,
      text: 'المتصفح الحالي لا يدعم الإشعارات. افتح التطبيق من Chrome على أندرويد أو Safari على iPhone.',
    };
  }
  if (!push.isInstalled()) {
    if (push.isIOS()) {
      return {
        ok: false,
        text: 'على iPhone: افتح رابط التطبيق في Safari، اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»، وبعدها افتح التطبيق من أيقونته وفعّل التنبيه من هنا.',
      };
    }
    if (push.canInstall()) {
      try {
        await push.promptInstall();
      } catch (e) {
        /* المتصفح قد يرفض التثبيت — نتابع */
      }
    }
  }
  const perm = await push.requestPermission();
  if (perm !== 'granted') {
    return {
      ok: false,
      text: 'لم يتم السماح بالإشعارات. يمكنك السماح بها من إعدادات المتصفح ثم المحاولة مرة أخرى.',
    };
  }
  await push.subscribe();
  return { ok: true };
}

export default function Reminders() {
  const { site } = useSite();
  const [diag, setDiag] = useState(() => diagnoseOnce());
  const light = useMemo(() => dailyLightFor(), []);

  useEffect(() => {
    setDiag(diagnoseOnce());
  }, []);

  const needsInstall = !diag.supported || (!diag.installed && diag.ios);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] text-[#b9912c]">رفيقك اليومي</p>
        <h1 className="hero-title text-3xl text-[#0e3b2e] md:text-4xl">التنبيهات الإيمانية</h1>
        <Ornament className="mt-3 h-4 w-40 text-[#b9912c]" />
        <p className="mt-3 max-w-2xl text-sm leading-8 text-[#3b6153]">
          نبضة ذكرٍ تصلك في الوقت الذي تختاره — حتى وأنت بعيد عن التطبيق. اختر وقتك وفعّل التنبيه اليومي.
        </p>
      </div>

      {/* نور اليوم */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#b9912c]/35 bg-gradient-to-bl from-[#fffdf6] via-[#fdf6e6] to-[#f6ecd4]">
        <div className="pointer-events-none absolute inset-3 rounded-[1.7rem] border border-[#b9912c]/25" />
        <div className="pointer-events-none absolute inset-0 arabesque opacity-40" />
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#f0d894]/50 blur-3xl soft-pulse" />
        <div className="relative p-6 md:p-9">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#125d46] px-3 py-1 text-[11px] text-[#f6e2a8]">
              <Sparkles size={13} /> نور اليوم
            </span>
            <span className="text-[10px] tracking-widest text-[#8a6a14]">{light.kind}</span>
          </div>
          <p className="ayah-text mt-5 text-[1.55rem] leading-[2.1] text-[#0e3b2e] md:text-[2rem]">{light.text}</p>
          <p className="mt-3 text-xs text-[#8a6a14]">{light.source}</p>
        </div>
      </section>

      <DailyReminder
        idKey="tilawat_daily_reminder_id"
        timeKey="tilawat_daily_reminder_time"
        label="التنبيه الإيماني اليومي"
        title={site?.reminderTitle || DEFAULT_REMINDER.title}
        body={site?.reminderBody || DEFAULT_REMINDER.body}
        defaultTime={site?.reminderTime || DEFAULT_REMINDER.time}
        icon={BellRing}
      />

      <DailyReminder
        idKey="tilawat_wird_reminder_id"
        timeKey="tilawat_wird_reminder_time"
        label="تذكير الورد اليومي"
        title="وردك من القرآن 📖"
        body="لم تنسَ وردك اليوم؟ دقائق من التلاوة تُنير يومك كلّه."
        defaultTime="20:00"
        icon={BookOpen}
      />

      {needsInstall ? (
        <div className="rounded-2xl border border-[#b9912c]/40 bg-[#fffdf6] p-4">
          <p className="flex items-center gap-2 text-xs font-bold text-[#8a6a14]">
            <Smartphone size={15} /> لتصل الإشعارات يجب تثبيت التطبيق
          </p>
          <ol className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#3b6153]">
            <li>1. افتح رابط التطبيق المنشور من متصفح هاتفك.</li>
            <li>2. من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية» (على iPhone: زر المشاركة ← إضافة إلى الشاشة الرئيسية).</li>
            <li>3. افتح التطبيق من أيقونته ثم فعّل التنبيه من هذه الصفحة.</li>
          </ol>
          <p className="mt-2 text-[10px] text-[#5b7a6c]">الإشعارات لا تعمل داخل معاينة التحرير — تعمل في الموقع المنشور فقط.</p>
        </div>
      ) : null}

      <section className="card-soft rounded-[1.8rem] p-5 md:p-6">
        <div className="flex items-center gap-2 text-[#b9912c]">
          <Info size={16} />
          <h2 className="font-display text-lg text-[#0e3b2e]">كيف يعمل؟</h2>
        </div>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#5b7a6c]">
          <li>• التنبيه يُرسل من خادم التطبيق، فيصلك ولو كان التطبيق مغلقًا تمامًا.</li>
          <li>• يمكنك إيقافه أو تغيير وقته في أي وقت من هذه الصفحة.</li>
          <li>• وضع «عدم الإزعاج» على هاتفك قد يمنع ظهور الإشعار — هذا سلوك الهاتف نفسه.</li>
          <li>• كل جهاز يُفعّل تنبيهاته الخاصة، والإعداد لا يحتاج تسجيل دخول.</li>
        </ul>
      </section>

      <SectionHead title="المزيد" subtitle="بقية أقسام التطبيق" />
      <div className="grid gap-3 md:grid-cols-3">
        <MiniCard to="/library" title="المكتبة" text="كل التلاوات مع بحث فوري" />
        <MiniCard to="/favorites" title="المفضلة" text="تلاواتك المحفوظة" />
        <MiniCard to="/about" title="عن الشيخ" text="السيرة والتواصل" />
      </div>
    </div>
  );
}

function DailyReminder({ idKey, timeKey, label, title, body, defaultTime, icon: Icon }) {
  const [time, setTime] = useState(() => localStorage.getItem(timeKey) || defaultTime);
  const [enabled, setEnabled] = useState(() => !!localStorage.getItem(idKey));
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem(timeKey) && defaultTime) setTime(defaultTime);
  }, [timeKey, defaultTime]);

  const enable = async () => {
    setMsg(null);
    setBusy('enable');
    try {
      const ready = await ensureSubscribed();
      if (!ready.ok) {
        setMsg({ ok: false, text: ready.text });
        return;
      }
      const old = localStorage.getItem(idKey);
      if (old) {
        try {
          await push.cancelSchedule(old);
        } catch (e) {
          /* الجدولة القديمة قد تكون منتهية */
        }
      }
      const { id } = await push.schedule({
        at: nextOccurrence(time),
        title,
        body,
        url: '#/reminders',
        repeat: 'daily',
        sound: 'chime',
      });
      localStorage.setItem(idKey, id);
      localStorage.setItem(timeKey, time);
      setEnabled(true);
      setMsg({ ok: true, text: `تم التفعيل — سيصلك التنبيه كل يوم الساعة ${time} حتى لو كان التطبيق مغلقًا.` });
    } catch (e) {
      setMsg({ ok: false, text: e?.say || 'تعذّر تفعيل التنبيه، حاول مرة أخرى.' });
    } finally {
      setBusy('');
    }
  };

  const disable = async () => {
    setBusy('disable');
    setMsg(null);
    try {
      const old = localStorage.getItem(idKey);
      if (old) await push.cancelSchedule(old);
      localStorage.removeItem(idKey);
      localStorage.setItem(timeKey, time);
      setEnabled(false);
      setMsg({ ok: true, text: 'تم إيقاف التنبيه على هذا الجهاز.' });
    } catch (e) {
      setMsg({ ok: false, text: e?.say || 'تعذّر إيقاف التنبيه.' });
    } finally {
      setBusy('');
    }
  };

  const sendTest = async () => {
    setBusy('test');
    setMsg(null);
    try {
      if (push.getPermission() !== 'granted') {
        const ready = await ensureSubscribed();
        if (!ready.ok) {
          setMsg({ ok: false, text: ready.text });
          return;
        }
      }
      const r = await push.send(null, { title, body, url: '#/reminders', sound: 'chime' });
      setMsg(
        r && r.sent > 0
          ? { ok: true, text: 'تم إرسال إشعار تجريبي — تحقّق من شريط الإشعارات.' }
          : { ok: false, text: 'لم يصل الإشعار. تأكد من فتح التطبيق من رابطه المنشور وتثبيته على الشاشة الرئيسية.' },
      );
    } catch (e) {
      setMsg({ ok: false, text: e?.say || 'تعذّر إرسال الإشعار التجريبي.' });
    } finally {
      setBusy('');
    }
  };

  return (
    <section className="card-soft rounded-[1.8rem] p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f6ecd4] text-[#8a6a14]">
            {enabled ? <Icon size={20} /> : <BellOff size={20} />}
          </span>
          <div>
            <p className="font-display text-lg text-[#0e3b2e]">{label}</p>
            <p className="text-[11px] text-[#5b7a6c]">
              {enabled ? `مُفعَّل — كل يوم الساعة ${time}` : 'غير مُفعَّل على هذا الجهاز'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-[#0e3b2e]/12 bg-white px-3 py-2">
            <span className="text-[11px] text-[#5b7a6c]">الوقت</span>
            <input
              type="time"
              dir="ltr"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-transparent text-sm tabular-nums text-[#0e3b2e] focus:outline-none"
            />
          </label>

          {enabled ? (
            <button
              onClick={disable}
              disabled={busy === 'disable'}
              className="flex items-center gap-2 rounded-xl border border-red-500/35 px-4 py-2.5 text-xs text-red-600 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              {busy === 'disable' ? <Loader2 size={15} className="animate-spin" /> : <BellOff size={15} />} إيقاف
            </button>
          ) : (
            <button
              onClick={enable}
              disabled={busy === 'enable'}
              className="btn-ink flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-60"
            >
              {busy === 'enable' ? <Loader2 size={15} className="animate-spin" /> : <Icon size={15} />} تفعيل
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#b9912c]/30 bg-[#fffdf6] p-4">
        <p className="text-[11px] text-[#8a6a14]">نص التنبيه</p>
        <p className="font-display mt-1 text-base text-[#0e3b2e]">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#5b7a6c]">{body}</p>
      </div>

      {msg ? (
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed ${
            msg.ok ? 'bg-emerald-500/10 text-emerald-800' : 'bg-amber-500/10 text-amber-800'
          }`}
        >
          {msg.ok ? (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          ) : (
            <XCircle size={15} className="mt-0.5 shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={sendTest}
          disabled={busy === 'test'}
          className="btn-ghost flex items-center gap-2 rounded-xl px-4 py-2 text-[11px] disabled:opacity-50"
        >
          {busy === 'test' ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} إرسال تجربة الآن
        </button>
      </div>
    </section>
  );
}

function MiniCard({ to, title, text }) {
  return (
    <a
      href={`#${to}`}
      className="card-soft rounded-2xl p-4 transition hover:border-[#b9912c]/50 hover:shadow-[0_20px_40px_-32px_rgba(14,59,46,0.7)]"
    >
      <p className="font-display text-base text-[#0e3b2e]">{title}</p>
      <p className="mt-1 text-[11px] text-[#5b7a6c]">{text}</p>
    </a>
  );
}