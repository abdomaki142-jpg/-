export const LOGO_URL =
  'https://api.whacka.app/storage/v1/object/public/app-images/platform/chat/image/49faaf5b-2f1d-456d-a579-50e89515e0ea/f502220e-637e-4dd6-9411-3f12ec1a8bc4.png';

export const PHOTO_URL =
  'https://api.whacka.app/storage/v1/object/public/app-images/platform/chat/image/49faaf5b-2f1d-456d-a579-50e89515e0ea/1961a082-7e6f-4588-8c57-dc7fa6219282.png';

export const APP_NAME = 'تلاوات الشيخ أحمد عبد القادر';

export const DISCLAIMER =
  'هذا الموقع مبادرة تطوعية من محبي الشيخ أحمد عبد القادر، وليس صادرًا عن الشيخ أو تابعًا له رسميًا، ولا يمثل جهة رسمية باسمه.';

export const DEFAULT_ABOUT = `هذه المكتبة الصوتية مخصّصة لتلاوات الشيخ أحمد عبد القادر، جمعنا فيها مجموعة من تلاواته في مكان واحد يسهل الوصول إليه والاستماع إليه في أي وقت.

يمكنك الاستماع للتلاوات مباشرة، البحث عن السورة التي تريدها، وحفظ تلاواتك المفضلة للرجوع إليها سريعًا.

هذا الموقع مبادرة تطوعية من محبي الشيخ، وليس صادرًا عنه رسميًا.`;

export const FONTS = [
  {
    key: 'tajawal',
    label: 'تجوال',
    note: 'حديث وواضح (الافتراضي)',
    body: "'Tajawal', system-ui, -apple-system, sans-serif",
    display: "'Amiri', 'Tajawal', serif",
  },
  {
    key: 'amiri',
    label: 'أميري',
    note: 'نسخي كلاسيكي فاخر',
    body: "'Amiri', 'Tajawal', serif",
    display: "'Amiri', serif",
  },
  {
    key: 'cairo',
    label: 'القاهرة',
    note: 'عصري بخطوط مستقيمة',
    body: "'Cairo', 'Tajawal', sans-serif",
    display: "'Cairo', sans-serif",
  },
  {
    key: 'reem',
    label: 'ريم كوفي',
    note: 'كوفي أنيق وواسع',
    body: "'Reem Kufi', 'Tajawal', sans-serif",
    display: "'Reem Kufi', sans-serif",
  },
  {
    key: 'almarai',
    label: 'المراعي',
    note: 'ناعم ومريح للقراءة الطويلة',
    body: "'Almarai', 'Tajawal', sans-serif",
    display: "'Almarai', sans-serif",
  },
  {
    key: 'noto',
    label: 'نوتو كوفي',
    note: 'وضوح عالٍ على الشاشات',
    body: "'Noto Kufi Arabic', 'Tajawal', sans-serif",
    display: "'Noto Kufi Arabic', sans-serif",
  },
  {
    key: 'aref',
    label: 'عارف رقعة',
    note: 'خط رقعة فاخر للعناوين',
    body: "'Aref Ruqaa', 'Tajawal', serif",
    display: "'Aref Ruqaa', 'Amiri', serif",
  },
  {
    key: 'scheherazade',
    label: 'شهرزاد',
    note: 'طراز مصحفي للآيات والنصوص',
    body: "'Scheherazade New', 'Amiri', serif",
    display: "'Scheherazade New', serif",
  },
];

// خط يرفعه المالك من جهازه (ملف .ttf / .otf / .woff)
export const CUSTOM_FONT_KEY = 'custom';
export const CUSTOM_FONT_FAMILY = 'SiteCustomFont';

export const CUSTOM_FONT_PRESET = {
  key: CUSTOM_FONT_KEY,
  label: 'خطك المرفوع',
  note: 'ملف خط رفعته من جهازك',
  body: `'${CUSTOM_FONT_FAMILY}', 'Tajawal', system-ui, sans-serif`,
  display: `'${CUSTOM_FONT_FAMILY}', 'Amiri', serif`,
};

export function fontFor(key) {
  if (key === CUSTOM_FONT_KEY) return CUSTOM_FONT_PRESET;
  return FONTS.find((f) => f.key === key) || FONTS[0];
}