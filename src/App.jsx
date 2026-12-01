import { useEffect, useRef } from 'react';
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BellRing, Heart, Home as HomeIcon, Info, Library as LibraryIcon, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { PlayerProvider } from './context/PlayerContext';
import MiniPlayer from './components/MiniPlayer';
import AccountButton from './components/AccountButton';
import Home from './pages/Home';
import Library from './pages/Library';
import Favorites from './pages/Favorites';
import About from './pages/About';
import Reminders from './pages/Reminders';
import Admin from './pages/Admin';
import { LOGO_URL, FONTS, fontFor, DISCLAIMER, CUSTOM_FONT_FAMILY } from './brand';
import { useSite } from './hooks/useSite';
import ProfilePage from './pages/Profile';
import { share } from './lib/share';

const BASE_NAV = [
  { to: '/', label: 'الرئيسية', icon: HomeIcon },
  { to: '/library', label: 'المكتبة', icon: LibraryIcon },
  { to: '/favorites', label: 'المفضلة', icon: Heart },
  { to: '/reminders', label: 'التنبيهات', icon: BellRing },
  { to: '/about', label: 'عن الشيخ', icon: Info },
  { to: '/profile', label: 'حسابي', icon: UserRound },
];

/** يحقن خط المالك المرفوع ويطبّق الخط المختار على الموقع بالكامل */
function useSiteFont(site) {
  useEffect(() => {
    const root = document.documentElement;
    const url = site?.customFontUrl;
    const styleId = 'site-custom-font';
    let node = document.getElementById(styleId);

    if (url) {
      if (!node) {
        node = document.createElement('style');
        node.id = styleId;
        document.head.appendChild(node);
      }
      node.textContent = `@font-face{font-family:'${CUSTOM_FONT_FAMILY}';src:url("${url}");font-weight:200 900;font-style:normal;font-display:swap;}`;
    } else if (node) {
      node.remove();
    }

    const font = fontFor(site?.fontKey || FONTS[0].key);
    root.style.setProperty('--font-body', font.body);
    root.style.setProperty('--font-display', font.display);
  }, [site?.fontKey, site?.customFontUrl]);
}

function BrandMark({ compact }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="relative shrink-0">
        <div className="absolute -inset-1 rounded-[18px] border border-[#b9912c]/40" />
        <img
          src={LOGO_URL}
          alt="شعار التطبيق"
          className={`${compact ? 'h-10 w-10 rounded-[14px]' : 'h-12 w-12 rounded-2xl'} object-cover`}
        />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] tracking-[0.24em] text-[#b9912c]">تلاوات</p>
        <p className="font-display truncate text-[15px] leading-tight text-[#0e3b2e]">الشيخ أحمد عبد القادر</p>
      </div>
    </div>
  );
}

function Shell() {
  const { isOwner } = useApp();
  const { site } = useSite();
  const scrollRef = useRef(null);
  const { pathname } = useLocation();

  useSiteFont(site);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [pathname]);

  const nav = isOwner ? [...BASE_NAV, { to: '/admin', label: 'التحكم', icon: ShieldCheck }] : BASE_NAV;
  const mobileNav = BASE_NAV.filter((item) => item.to !== '/about');  return (
    <div className="paper-bg flex h-full w-full overflow-hidden">
      {/* الشريط الجانبي — سطح المكتب */}
      <aside className="hidden shrink-0 flex-col border-l border-[#b9912c]/25 bg-white/70 backdrop-blur-xl md:flex md:w-64">
        <div className="px-5 pb-5 pt-7">
          <BrandMark />
        </div>
        <div className="mx-5 gold-line h-px" />
        <nav className="mt-4 flex-1 space-y-1.5 px-3">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-gradient-to-l from-[#125d46] to-[#0b3d2d] text-[#fdfaf2] shadow-[0_16px_30px_-22px_rgba(11,61,45,0.9)]'
                    : 'text-[#3b6153] hover:bg-[#0e3b2e]/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-xl transition ${
                      isActive ? 'bg-white/15 text-[#f6e2a8]' : 'bg-[#b9912c]/10 text-[#8a6a14]'
                    }`}
                  >
                    <item.icon size={16} />
                  </span>
                  <span className="truncate font-medium">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mx-4 mb-4 rounded-2xl border border-[#b9912c]/25 bg-[#fffdf6] p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-bold text-[#8a6a14]">
            <Sparkles size={12} /> مبادرة من محبيه
          </p>
          <p className="mt-1 text-[10px] leading-relaxed text-[#5b7a6c]">
            موقع تطوعي يجمع التلاوات، ليس جهة رسمية باسم الشيخ.
          </p>
        </div>
      </aside>

      {/* العمود الرئيسي */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-[3px] shrink-0 bg-gradient-to-l from-[#a9820f] via-[#e6cd7f] to-[#a9820f]" />

        <header className="shrink-0 border-b border-[#b9912c]/20 bg-white/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 md:px-8">
            <div className="md:hidden">
              <BrandMark compact />
            </div>

            <div className="hidden md:block">
              <p className="text-[10px] tracking-[0.28em] text-[#b9912c]">المكتبة الصوتية</p>
              <h1 className="font-display text-lg leading-tight text-[#0e3b2e]">
                تلاوات الشيخ أحمد عبد القادر
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {isOwner ? (
                <NavLink
                  to="/admin"
                  className="flex items-center gap-1.5 rounded-full border border-[#b9912c]/35 bg-white px-2.5 py-2 text-[11px] text-[#8a6a14] transition hover:border-[#b9912c]/70 sm:px-3"
                  title="لوحة التحكم"
                >
                  <ShieldCheck size={14} /> <span className="hidden sm:inline">لوحة التحكم</span>
                </NavLink>
              ) : null}
              <AccountButton />
            </div>
          </div>
        </header>

        <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/library" element={<Library />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/reminders" element={<Reminders />} />
              <Route path="/about" element={<About />} />              <Route path="/admin" element={<Admin />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<Home />} />
            </Routes>

            <footer className="mt-12 border-t border-[#b9912c]/20 pt-6 pb-2 text-center">
              <div className="mx-auto mb-4 h-px w-24 gold-line" />
              <p className="mx-auto max-w-2xl text-[11px] leading-relaxed text-[#5b7a6c]">{DISCLAIMER}</p>
              <p className="mt-2 text-[10px] text-[#5b7a6c]/70">
                صُنع بمحبة — {new Date().getFullYear()}
              </p>
              <button
                onClick={() =>
                  share.whatsapp(
                    '201112445685',
                    'السلام عليكم عبدو مكي، أتواصل معك بخصوص تطبيق تلاوات الشيخ أحمد عبد القادر.',
                  )
                }
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#b9912c]/40 bg-white px-3 py-1.5 text-[10px] text-[#8a6a14] transition hover:bg-[#fffdf6]"
              >
                تطوير وتصميم: عبدو مكي — واتساب
              </button>
            </footer>
            <div className="h-4" />
          </div>
        </main>

        <MiniPlayer />

        {/* شريط التنقل السفلي — الهاتف */}
        <nav className="shrink-0 rounded-t-[22px] border-t border-[#b9912c]/25 bg-white/95 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-18px_40px_-30px_rgba(14,59,46,0.6)] backdrop-blur-xl md:hidden">
          <div className="flex items-stretch">
            {mobileNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[9px] transition ${
                    isActive ? 'text-[#0e3b2e]' : 'text-[#5b7a6c]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`grid h-8 w-11 place-items-center rounded-full transition ${
                        isActive
                          ? 'bg-gradient-to-br from-[#f0d894] to-[#c9a227] text-[#08301f] shadow-[0_10px_20px_-12px_rgba(169,130,15,0.9)]'
                          : ''
                      }`}
                    >
                      <item.icon size={18} />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);

  return (
    <AppProvider>
      <PlayerProvider>
        <HashRouter>
          <Shell />
        </HashRouter>
      </PlayerProvider>
    </AppProvider>
  );
}