import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Facebook, Info, Mail, MessageCircle, Send, Share2 } from 'lucide-react';
import { useSite } from '../hooks/useSite';
import { share } from '../lib/share';
import { LOGO_URL, PHOTO_URL, DEFAULT_ABOUT, DISCLAIMER } from '../brand';
import { Ornament } from './Home';

export default function About() {
  const { about } = useSite();
  const [copied, setCopied] = useState(false);

  const paragraphs = (about?.text || DEFAULT_ABOUT || '').split('\n').filter((p) => p.trim());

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
    <div className="space-y-6">
      <section className="card-surface relative overflow-hidden rounded-[2.25rem]">
        <div className="ornament-field pointer-events-none absolute inset-0" />
        <div className="relative grid gap-0 md:grid-cols-[330px_1fr]">
          <div className="portrait-stage relative flex items-end justify-center overflow-hidden border-l border-[#b9912c]/25">
            <div className="pointer-events-none absolute inset-0 arabesque opacity-40" />
            <img
              src={about?.photoUrl || PHOTO_URL}
              alt="الشيخ أحمد عبد القادر"
              className="relative h-80 w-full object-contain object-bottom md:h-[430px]"
              onError={(e) => {
                e.currentTarget.src = LOGO_URL;
              }}
            />
          </div>
          <div className="flex flex-col justify-center p-6 md:p-10">
            <p className="text-[11px] tracking-[0.28em] text-[#b9912c]">نبذة</p>
            <h1 className="hero-title mt-2 text-3xl leading-[1.4] text-[#0e3b2e] md:text-[2.7rem]">
              الشيخ أحمد عبد القادر
            </h1>
            <Ornament className="mt-3 h-4 w-40 text-[#b9912c]" />
            <p className="mt-3 text-sm text-[#5b7a6c]">قارئ ومُقرئ — مكتبة تلاوات يجمعها محبّوه</p>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#b9912c]/35 bg-[#fffdf6] p-4">
              <Info size={17} className="mt-0.5 shrink-0 text-[#b9912c]" />
              <p className="text-[12px] leading-relaxed text-[#3b6153]">{DISCLAIMER}</p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/library" className="btn-gold rounded-full px-5 py-2.5 text-xs font-bold">
                الاستماع إلى التلاوات
              </Link>
              <button onClick={shareApp} className="btn-ghost flex items-center gap-2 rounded-full px-4 py-2.5 text-xs">
                {copied ? <Check size={14} /> : <Share2 size={14} />}
                {copied ? 'تم نسخ الرابط' : 'شارك التطبيق'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card-soft rounded-[1.8rem] p-6 md:p-9">
        <div className="mb-4 flex items-center gap-2 text-[#b9912c]">
          <BookOpen size={18} />
          <h2 className="font-display text-xl text-[#0e3b2e]">السيرة والكلمة</h2>
        </div>
        <div className="space-y-3 text-sm leading-9 text-[#3b6153]">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {about?.whatsapp || about?.email || about?.facebook || about?.telegram ? (
        <section className="grid gap-3 md:grid-cols-2">
          {about?.whatsapp ? (
            <Contact
              icon={MessageCircle}
              label="واتساب"
              value={about.whatsapp}
              href={`https://wa.me/${String(about.whatsapp).replace(/[^\d]/g, '')}`}
            />
          ) : null}
          {about?.email ? (
            <Contact icon={Mail} label="البريد" value={about.email} href={`mailto:${about.email}`} />
          ) : null}
          {about?.facebook ? (
            <Contact icon={Facebook} label="فيسبوك" value={about.facebook} href={about.facebook} />
          ) : null}
          {about?.telegram ? (
            <Contact icon={Send} label="تيليجرام" value={about.telegram} href={about.telegram} />
          ) : null}
        </section>
      ) : null}

      <section className="relative overflow-hidden rounded-[1.8rem] border border-[#b9912c]/40 bg-gradient-to-bl from-[#fffdf6] via-[#fdf6e6] to-[#f5ebd2] p-6">
        <div className="pointer-events-none absolute inset-3 rounded-[1.3rem] border border-[#b9912c]/25" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] tracking-[0.24em] text-[#8a6a14]">للتواصل مع المطوّر</p>
            <h2 className="font-display mt-1 text-xl text-[#0e3b2e]">عبدو مكي</h2>
            <p dir="ltr" className="mt-1 text-sm font-bold tabular-nums text-[#0e3b2e]">
              0111 244 5685
            </p>
          </div>
          <button
            onClick={() =>
              share.whatsapp(
                '201112445685',
                'السلام عليكم عبدو مكي، أتواصل معك بخصوص تطبيق تلاوات الشيخ أحمد عبد القادر.',
              )
            }
            className="btn-ink inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
          >
            <MessageCircle size={15} /> تواصل على واتساب
          </button>
        </div>
      </section>

      <section className="card-soft rounded-[1.8rem] p-6">
        <h2 className="font-display text-lg text-[#0e3b2e]">عن هذا الموقع</h2>
        <p className="mt-2 text-sm leading-8 text-[#5b7a6c]">
          هذه مكتبة صوتية تطوعية يجمعها محبّو الشيخ، وتُدار من لوحة تحكم خاصة تُتيح إضافة التلاوات والأقسام
          والإعلانات وتعديل السيرة. أبواب المشاركة مفتوحة لكل من يملك تلاوة نافعة.
        </p>
      </section>
    </div>
  );
}

function Contact({ icon: Icon, label, value, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="card-soft flex items-center gap-3 rounded-2xl p-4 transition hover:border-[#b9912c]/50"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f6ecd4] text-[#8a6a14]">
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] text-[#5b7a6c]">{label}</span>
        <span className="block truncate text-sm text-[#0e3b2e]">{value}</span>
      </span>
    </a>
  );
}