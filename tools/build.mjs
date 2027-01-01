// Builds the site's pages from the strings below: index.html (Arabic), en/index.html (English),
// privacy/index.html (both languages), apk/index.html (a short link to the APK) and 404.html.
// Run: node tools/build.mjs   — and commit the generated pages with the change.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://cmltkn00.github.io/dar-tv-site/';
const APK = 'https://github.com/cmltkn00/dar-tv-site/releases/latest/download/dar-tv-site.apk';
const SHORT = 'cmltkn00.github.io/dar-tv-site/apk';
const CODE = '4261582'; // the Downloader code (AFTVnews URL shortener, aftv.news/4261582) → releases/latest/download/dar-tv.apk
const MAIL = 'dar.tv.app@gmail.com';
const PLAY = ''; // the Google Play link, once the app is published there
const CSP = "default-src 'none'; img-src 'self' data:; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'";   // no scripts, nothing from other sites
const SEC = `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Line icons, 24×24, drawn with currentColor.
const ICON = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  temp: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  tv: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="m8 2 4 4 4-4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  play: '<path d="M5 3.5v17a1 1 0 0 0 1.5.9l14-8.5a1 1 0 0 0 0-1.8l-14-8.5A1 1 0 0 0 5 3.5z"/>',
  usb: '<path d="M12 2v14M9 5l3-3 3 3M7 10v3l5 3 5-3v-4"/><circle cx="12" cy="19" r="2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
};
const icon = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

const T = {
  ar: {
    dir: 'rtl', path: '', other: 'en/', otherL: 'English', otherLang: 'en',
    title: 'دار – شاشة البيت لتلفازك | مواقيت الصلاة والقرآن الكريم على Android TV',
    desc: 'تطبيق «دار» لأجهزة Android TV: الساعة والتاريخ الهجري، ومواقيت الصلاة والأذان بصوت تختاره، والاستماع إلى القرآن الكريم بأصوات 60 قارئًا، والأذكار، وخلفيات الشاشة. بلا حساب ولا إعلانات.',
    skip: 'تخطَّ إلى المحتوى',
    nav: [['tour', 'المزايا'], ['install', 'التثبيت'], ['remote', 'الريموت'], ['faq', 'الأسئلة'], ['privacy/', 'الخصوصية']],
    kicker: 'تطبيق لأجهزة Android TV',
    h1: 'شاشة البيت <span>لتلفازك</span>',
    lead: 'مواقيت الصلاة والأذان بصوت تختاره، والقرآن الكريم، والأذكار، وخلفيات جميلة للشاشة. يُدار بالريموت وحده، ويُقرأ من آخر الغرفة.',
    tvNote: `على التلفاز: متصفح التلفاز لا يثبّت ملفات APK. استخدم تطبيق Downloader واكتب فيه الرمز <code dir="ltr">${CODE}</code>`,
    apk: 'حمّل ملف APK', playSoon: 'قريبًا على Google Play', playGo: 'احصل عليه من Google Play',
    facts: [['60', 'قارئًا للقرآن الكريم'], ['0', 'حسابات أو إعلانات'], ['8', 'طرق لحساب المواقيت']],
    heroAlt: 'الشاشة الرئيسية لتطبيق دار على التلفاز: الساعة ومواقيت الصلاة وصف التطبيقات',
    tourK: 'جولة في التطبيق',
    tour: [
      { id: 'prayer', img: 'tv-settings', k: 'مواقيت الصلاة', h: 'الصلاة القادمة أمام عينك، والأذان لا يفوتك',
        p: 'في مدن السعودية تُعرض مواقيت تقويم أم القرى الرسمي كما هي، ويحفظها التلفاز لسنة كاملة. وفي بقية مدن العالم تُحسب داخل التلفاز، فتعمل بلا إنترنت. عدّ تنازلي للصلاة القادمة، وتنبيه قبل الأذان بالمدة التي تختارها، ثم يُرفع الأذان بأحد أربعة أصوات، وللفجر أذانه بأحد ثلاثة أصوات، حتى والتلفاز على تطبيق آخر: يتوقف صوت ذلك التطبيق حتى ينتهي الأذان ثم يعود.',
        li: ['أم القرى، ورابطة العالم الإسلامي، والهيئة المصرية، والكويت، وقطر، ودبي، وكراتشي، وأمريكا الشمالية', 'العصر على مذهب الجمهور أو الحنفي، وتعديل يدوي بالدقائق', 'التاريخ الهجري بجانب الميلادي'],
        alt: 'إعدادات مواقيت الصلاة في دار: أم القرى وحساب العصر والتعديل اليدوي ومواقيت اليوم' },
      { id: 'quran', img: 'tv-quran', k: 'القرآن الكريم', h: 'المصحف كاملًا بأصوات ستين قارئًا وقراءة',
        p: 'اختر القارئ ثم السورة. تستمر التلاوة وأنت في الشاشة الرئيسية، وتتوقف عند الأذان ثم تكمل وحدها. أئمة الحرمين وكبار قرّاء مصر، والمصحف المجوّد والمعلّم.',
        li: ['متابعة السور تلقائيًا، أو تكرار السورة', 'أزرار التشغيل في الريموت تعمل من أي شاشة', 'تغيير القارئ يُكمل السورة نفسها بصوته'],
        alt: 'صفحة الاستماع إلى القرآن الكريم: قائمة القرّاء وشبكة السور' },
      { id: 'wall', img: 'tv-wall', k: 'لوحة الجدار وشاشة التوقف', h: 'حين يُترك التلفاز، تصير شاشته لوحة',
        p: 'صورة طبيعية تختارها، أو مناظر تتبدل، أو صور عائلتك من الجوال، تملأ الشاشة وحدها ومعها اسم المصوّر فقط. ويمكن جعل «دار» شاشة التوقف في التلفاز.',
        li: ['يبدأ وضع اللوحة وحده بعد المدة التي تحددها', 'أي زر في الريموت يعيد الشاشة الرئيسية'],
        alt: 'وضع اللوحة: بحيرة فيروزية وممر خشبي بين أشجار الخريف، واسم المصوّر في الزاوية' },
      { id: 'phone', img: 'tv-from-phone', phone: 'phone-1', k: 'من الجوال', h: 'امسح الرمز، وأرسل للتلفاز من جوالك',
        p: 'صور للوحة الجدار، ورسالة تظهر على الشاشة، وأذكار، ورابط مقطع يوتيوب. كل ذلك يمرّ داخل شبكة البيت مباشرة إلى التلفاز برمز ربط من أربعة أرقام، ولا يُرفع إلى أي خادم.',
        li: ['لا تطبيق على الجوال: تكفي الكاميرا والمتصفح', 'الجوال والتلفاز على شبكة Wi-Fi نفسها'],
        alt: 'شاشة الربط بالجوال: رمز QR ورمز من أربعة أرقام', phoneAlt: 'صفحة الإرسال على الجوال' },
      { id: 'news', img: 'tv-news', k: 'الأخبار والمباريات', h: 'عناوين من مصادر تختارها، ومباريات اليوم بشعارات الأندية',
        p: 'اختر المصادر: العربية والحدث والإخبارية والشرق وCNBC عربية وسكاي نيوز عربية وغيرها، وبجانب كل عنوان شعار مصدره. واختر الدوريات والكؤوس، من الدوري السعودي وكأس الملك وكأس السوبر إلى أبطال أوروبا، ومعها بطولات دولتك المحلية حسب موقعك، كدوري الدرجة الأولى. النتائج تتحدث أثناء المباراة، والأخبار في بطاقة مستقلة عن مواقيت الصلاة.',
        li: ['ستة أشكال للعرض، ومعها إن شئت شريط أخبار متحرك أسفل الشاشة يمرّ على كل أخبار اليوم بعشر سرعات', 'المباريات وحدها في الشكل والأخبار في الشريط، إن شئت', 'أقسام: سياسة واقتصاد ورياضة ومباريات اليوم'],
        alt: 'مباريات اليوم في قائمة: شعار كل نادٍ ثم اسمه، وموعد كل مباراة بينهما، مقسمة حسب الدوري والكأس',
        looks: [['look-crawl', 'شريط متحرك'], ['look-mo', 'المباريات فقط'], ['look-tiles', 'بطاقات'], ['look-grid', 'شبكة الشعارات']] },
      { id: 'look', img: 'tv-home-photo', k: 'كما تحب', h: 'ليل دار، نهار دار، أو منظر من الطبيعة خلف الساعة',
        p: 'بجانب الساعة: المواقيت، أو الأخبار ومباريات اليوم، أو صور تتبدل، أو قناة، أو مقطع يوتيوب. صف لتطبيقاتك المفضلة يفتحها الريموت مباشرة، وتبديل تلقائي بين الفاتح والداكن عند الشروق والمغرب.',
        li: ['خلفية بلون القالب، أو بمنظر طبيعي من صور التطبيق بدقة 4K، أو بصورة من صورك', 'درجة الحرارة الحالية لمدينتك', 'العربية والإنجليزية'],
        alt: 'الشاشة الرئيسية وخلفها بحيرة وجبال، والساعة ومواقيت الصلاة فوقها',
        looks: [['look-night', 'ليل دار'], ['look-day', 'نهار دار'], ['look-sunset', 'خلفية: غروب'], ['look-valley', 'خلفية: وادٍ أخضر']] },
      { id: 'about', img: 'tv-about', k: 'عن التطبيق', h: 'كل ما تحتاج معرفته عن «دار» في صفحة واحدة',
        p: 'في الإعدادات ← «عن التطبيق»: رقم النسخة التي عندك، ووصف قصير لما يفعله التطبيق، ووعود الخصوصية، ورمز QR يفتح هذا الموقع بكاميرا الجوال.',
        li: ['رقم النسخة، لتعرف إن كان عندك تحديث', 'بلا حساب ولا إعلانات ولا تتبّع', 'عنوان سياسة الخصوصية وبريد التواصل'],
        alt: 'صفحة «عن التطبيق» في إعدادات دار: الشعار ورقم النسخة ووصف التطبيق ووعود الخصوصية' },
    ],
    moreH: 'وأشياء صغيرة تصنع الفرق',
    more: [
      ['sun', 'أذكار في وقتها', 'الصباح والمساء وبعد الصلاة وقبل النوم، وأذكارك أنت من الجوال.'],
      ['temp', 'درجة الحرارة', 'الحالية لمدينتك، ويمكن إخفاؤها.'],
      ['grid', 'صف التطبيقات', 'ثبّت ما تستخدمه كثيرًا، وزر لقنوات التلفاز، وزر «التطبيقات» يعرض كل تطبيقات الجهاز لتفتح أيًّا منها.'],
      ['moon', 'شاشة توقف', 'اجعل «دار» شاشة التوقف حين يُترك التلفاز.'],
      ['globe', 'الأخبار والمباريات', 'عناوين من مصادر تختارها، منها العربية والإخبارية وCNBC عربية، ومباريات اليوم والكؤوس بشعارات الأندية الرسمية، في ستة أشكال ومعها شريط متحرك إن شئت.'],
      ['shield', 'بلا حساب ولا إعلانات', 'صورك ورسائلك تبقى في التلفاز.'],
    ],
    insK: 'التثبيت', insH: 'ثلاث طرق لتثبيت «دار»',
    ins: [
      ['play', 'من Google Play', 'ابحث عن «دار» في متجر التلفاز وثبّته. <b>قريبًا.</b>'],
      ['link', 'بتطبيق Downloader', `ثبّت Downloader من متجر التلفاز، واسمح له بالتثبيت من مصادر غير معروفة، ثم اكتب فيه الرمز:<code dir="ltr" class="code">${CODE}</code><small>أو الرابط <span dir="ltr">${SHORT}</span></small>`],
      ['usb', 'بذاكرة USB', 'حمّل <b>dar-tv-site.apk</b> من الزر أدناه، وانسخه إلى ذاكرة USB، ثم افتحه من مدير الملفات في التلفاز.'],
    ],
    insNote: 'بعد التثبيت افتح «دار» من قائمة التطبيقات، واختر مدينتك من الإعدادات ← الموقع. يعمل على Android TV وGoogle TV من الإصدار 7.0 فما فوق، ومنها شاشات TCL.',
    remK: 'الريموت', remH: 'كل شيء بخمسة أزرار',
    rem: [['الأسهم', 'التنقل بين الأزرار والعناصر'], ['OK', 'الاختيار والفتح'], ['رجوع', 'إغلاق أي صفحة والعودة للشاشة الرئيسية'], ['تشغيل/إيقاف', 'إيقاف التلاوة ومتابعتها من أي مكان'], ['التالي / السابق', 'السورة التالية أو السابقة']],
    faqK: 'أسئلة شائعة', faqH: 'قبل أن تسأل',
    faq: [
      ['هل يحتاج التطبيق إلى إنترنت؟', 'المواقيت والأذكار تعمل بدونه، وفي السعودية يلزم اتصال مرة في السنة لجلب تقويم أم القرى الرسمي. الاستماع إلى القرآن ودرجة الحرارة والأخبار والمباريات والقنوات تحتاج اتصالًا.'],
      ['المواقيت تختلف دقيقة أو دقيقتين عن تقويم المسجد', 'في السعودية تأتي المواقيت من تقويم أم القرى الرسمي نفسه بعد أول اتصال بالإنترنت. وفي غيرها اختر طريقة الحساب المعتمدة في بلدك، ثم استخدم «تعديل يدوي بالدقائق» في الإعدادات ← مواقيت الصلاة.'],
      ['الجوال لا يفتح صفحة الإرسال', 'تأكد أن الجوال والتلفاز على شبكة Wi-Fi نفسها، وأن الجوال ليس على بيانات الجوال.'],
      ['ظهرت رسالة «تعذّر تشغيل السورة»', 'تأكد من اتصال التلفاز بالإنترنت، أو جرّب قارئًا آخر؛ السور غير المتوفرة بصوت قارئ تظهر باهتة.'],
      ['هل يعمل على شاشات TCL؟', 'نعم. أغلب شاشات TCL تعمل بنظام Google TV أو Android TV، وعليها يعمل «دار» بكل مزاياه. تأكد من ظهور «Google TV» أو «Android TV» في الشاشة الرئيسية أو على علبة الشاشة، ثم ثبّته بتطبيق Downloader والرمز 4261582. الشاشات التي تعمل بنظام Roku أو بنظام TCL الخاص لا تدعمه؛ ويكفيها جهاز Google TV يوصل بمنفذ HDMI.'],
      ['هل يعمل على الجوال أو التابلت؟', 'لا، «دار» مصمم لشاشة التلفاز والريموت. الجوال يُستخدم فقط للإرسال إلى التلفاز.'],
      ['كيف أعرف نسخة «دار» التي عندي؟', 'من الإعدادات ← «عن التطبيق»: فيها رقم النسخة، ورمز QR يفتح هذا الموقع بكاميرا الجوال، وعنوان سياسة الخصوصية وبريد التواصل. وإن صدرت نسخة أحدث تظهر نقطة على زر الإعدادات وسطر «تحديث جديد متاح» أعلى الصفحة، وآخر نسخة دائمًا في زر التحميل أعلى هذه الصفحة.'],
      ['هل يجمع التطبيق بياناتي؟', 'لا. لا حساب ولا إعلانات ولا أدوات تتبّع، وما ترسله من الجوال يبقى في التلفاز. التفاصيل في سياسة الخصوصية.'],
    ],
    conK: 'تواصل معنا', conH: 'سؤال، أو اقتراح، أو مشكلة؟', conP: 'اكتب لنا، ونرد عليك في أقرب وقت.',
    privL: 'سياسة الخصوصية', rights: '© 2026 دار. جميع الحقوق محفوظة.',
    privT: 'سياسة الخصوصية – دار', back: 'العودة إلى الموقع',
    nf: 'هذه الصفحة غير موجودة.', home: 'الصفحة الرئيسية',
  },
  en: {
    dir: 'ltr', path: '../', other: '', otherL: 'العربية', otherLang: 'ar',
    title: 'Dar – the home screen for your TV | Prayer times and the Holy Quran on Android TV',
    desc: 'Dar for Android TV: the clock and Hijri date, prayer times and the adhan in a voice you choose, the Holy Quran in 60 reciters’ voices, adhkar and screen backgrounds. No account, no ads.',
    skip: 'Skip to content',
    nav: [['tour', 'Features'], ['install', 'Install'], ['remote', 'Remote'], ['faq', 'FAQ'], ['privacy/', 'Privacy']],
    kicker: 'An app for Android TV',
    h1: 'The home screen <span>for your TV</span>',
    lead: 'Prayer times and the adhan in a voice you choose, the Holy Quran, adhkar and beautiful screen backgrounds. Run with the remote alone, and readable from across the room.',
    tvNote: `On the TV: the TV\u2019s browser can\u2019t install APK files. Use the Downloader app and type in it the code <code dir="ltr">${CODE}</code>`,
    apk: 'Download the APK', playSoon: 'Coming to Google Play', playGo: 'Get it on Google Play',
    facts: [['60', 'Quran reciters'], ['0', 'accounts or ads'], ['8', 'prayer time methods']],
    heroAlt: 'Dar’s home screen on a TV: the clock, prayer times and the apps row',
    tourK: 'A tour of the app',
    tour: [
      { id: 'prayer', img: 'tv-settings', k: 'Prayer times', h: 'The next prayer in view, and never a missed adhan',
        p: 'In Saudi cities the times are the official Umm al-Qura calendar’s own, kept on the TV for a whole year. Anywhere else in the world they are calculated on the TV, so they work offline. A countdown to the next prayer, an alert before the adhan as early as you choose, then the adhan itself in one of four voices, with one of three for Fajr, even while the TV is on another app: its sound pauses until the adhan ends, then comes back.',
        li: ['Umm al-Qura, Muslim World League, Egyptian, Kuwait, Qatar, Dubai, Karachi and ISNA', 'Asr by the majority or Hanafi school, with a manual adjustment in minutes', 'The Hijri date beside the Gregorian one'],
        alt: 'Dar\u2019s prayer times settings: the method, Asr, the manual adjustment and today\u2019s times' },
      { id: 'quran', img: 'tv-quran', k: 'The Holy Quran', h: 'The whole Quran in sixty reciters’ voices',
        p: 'Pick a reciter, then a surah. The recitation keeps playing on the home screen, pauses for the adhan and carries on by itself. The imams of the two Holy Mosques, the great reciters of Egypt, the Mujawwad and the teaching Mushaf.',
        li: ['Continue to the next surah, or repeat the surah', 'The remote’s play keys work from any screen', 'Changing the reciter carries on the same surah in their voice'],
        alt: 'The Quran page: the reciters list and the surah grid' },
      { id: 'wall', img: 'tv-wall', k: 'Wall art and screensaver', h: 'When the TV sits idle, its screen becomes a painting',
        p: 'A landscape you choose, a rotating set of scenes, or your family’s photos sent from a phone, filling the screen with only the photographer’s name. Dar can also be the TV’s screensaver.',
        li: ['Wall mode starts by itself after the delay you set', 'Any remote key brings back the home screen'],
        alt: 'Wall mode: a turquoise lake and a wooden walkway among autumn trees, the photographer’s name in the corner' },
      { id: 'phone', img: 'tv-from-phone', phone: 'phone-1', k: 'From your phone', h: 'Scan the code, and send to the TV from your phone',
        p: 'Photos for the wall, a note shown on screen, adhkar and a YouTube link. All of it goes straight to the TV inside your home network with a four-digit pairing code, and is never uploaded to any server.',
        li: ['No phone app: the camera and the browser are enough', 'The phone and the TV on the same Wi-Fi'],
        alt: 'The phone pairing screen: a QR code and a four-digit code', phoneAlt: 'The send page on a phone' },
      { id: 'news', img: 'tv-news', k: 'News and matches', h: 'Headlines from sources you choose, and today’s matches with the clubs’ logos',
        p: 'Pick the sources, from the BBC, CNBC and Arab News to Al Arabiya, Al Ekhbariya and CNBC Arabia in Arabic, each headline with its source’s logo beside it. Pick the leagues and cups, from the Saudi Pro League, the King’s Cup and the super cups to the Champions League, and your own country’s competitions for your location, such as its second division. Scores update during the match, and the news sits in a card of its own, apart from the prayer times.',
        li: ['Six looks, and with any of them, if you like, a news crawl along the bottom of the screen that runs through all of the day’s news at ten speeds', 'The matches alone in the look and the news in the crawl, if you like', 'Sections: politics, business, sport and today’s matches'],
        alt: 'Today’s matches in a list: each club’s logo then its name, each match’s kick-off time between them, grouped by league and cup',
        looks: [['look-crawl', 'News crawl'], ['look-mo', 'Matches only'], ['look-tiles', 'Cards'], ['look-grid', 'Logo grid']] },
      { id: 'look', img: 'tv-home-photo', k: 'Your way', h: 'Dar Night, Dar Day, or a landscape behind the clock',
        p: 'Beside the clock: the prayer times, the news and today’s matches, rotating photos, a channel or a YouTube video. A row of your favourite apps that the remote opens directly, and an automatic switch between light and dark at sunrise and sunset.',
        li: ['A background in the theme’s colour, a 4K landscape from the app’s own pictures, or one of your photos', 'The current temperature in your city', 'Arabic and English'],
        alt: 'The home screen over a mountain lake, the clock and the prayer times on top',
        looks: [['look-night', 'Dar Night'], ['look-day', 'Dar Day'], ['look-sunset', 'Background: sunset'], ['look-valley', 'Background: green valley']] },
      { id: 'about', img: 'tv-about', k: 'About', h: 'All about Dar on one page',
        p: 'In Settings → About: the version you have, a short note on what the app does, its privacy promises, and a QR code that opens this site with your phone’s camera.',
        li: ['The version number, so you know if there is an update', 'No account, no ads, no tracking', 'The privacy policy’s address and the contact e-mail'],
        alt: 'The About page in Dar’s settings: the logo, the version, what the app does and its privacy promises' },
    ],
    moreH: 'And the small things that make the difference',
    more: [
      ['sun', 'Adhkar on time', 'Morning, evening, after prayer and before sleep, plus your own from the phone.'],
      ['temp', 'Temperature', 'The current reading for your city, and it can be hidden.'],
      ['grid', 'Apps row', 'Pin what you use most, plus a key for the TV’s channels and an “Apps” key that lists every app on the TV to open any of them.'],
      ['moon', 'Screensaver', 'Make Dar the screensaver when the TV sits idle.'],
      ['globe', 'News and matches', 'Headlines from sources you choose, Al Arabiya, CNBC and the BBC among them, and today’s matches and cups with the clubs’ official logos, in six looks, with a news crawl if you like.'],
      ['shield', 'No account, no ads', 'Your photos and notes stay on the TV.'],
    ],
    insK: 'Install', insH: 'Three ways to install Dar',
    ins: [
      ['play', 'From Google Play', 'Search for “Dar” in the TV’s store and install it. <b>Coming soon.</b>'],
      ['link', 'With the Downloader app', `Install Downloader from the TV’s store, allow it to install unknown apps, then type in it the code:<code dir="ltr" class="code">${CODE}</code><small>or the link <span dir="ltr">${SHORT}</span></small>`],
      ['usb', 'With a USB stick', 'Download <b>dar-tv-site.apk</b> with the button below, copy it to a USB stick, then open it from the TV’s file manager.'],
    ],
    insNote: 'After installing, open Dar from the apps list and choose your city in Settings → Location. It runs on Android TV and Google TV 7.0 and later, TCL screens among them.',
    remK: 'The remote', remH: 'Everything with five keys',
    rem: [['Arrows', 'Move between buttons and items'], ['OK', 'Select and open'], ['Back', 'Close any page and return home'], ['Play/Pause', 'Pause and resume the recitation from anywhere'], ['Next / Previous', 'The next or previous surah']],
    faqK: 'FAQ', faqH: 'Before you ask',
    faq: [
      ['Does the app need the internet?', 'Prayer times and adhkar work offline; in Saudi Arabia a connection once a year fetches the official Umm al-Qura calendar. The Quran, the temperature, the news and matches, and channels need a connection.'],
      ['The times differ by a minute or two from my mosque’s calendar', 'In Saudi Arabia the times come from the official Umm al-Qura calendar itself after the first internet connection. Elsewhere, choose your country’s method, then use “Manual adjustment in minutes” in Settings → Prayer times.'],
      ['My phone won’t open the send page', 'Make sure the phone and the TV are on the same Wi-Fi, and that the phone isn’t on mobile data.'],
      ['I see “Couldn’t play the surah”', 'Check the TV’s internet connection, or try another reciter; surahs a reciter lacks are shown dimmed.'],
      ['Does it work on TCL screens?', 'Yes. Most TCL screens run Google TV or Android TV, and Dar runs on them with all its features. Check that «Google TV» or «Android TV» shows on the home screen or the box, then install it with the Downloader app and the code 4261582. Screens on Roku or on TCL’s own system don’t support it; a Google TV device plugged into HDMI does the job.'],
      ['Does it work on phones or tablets?', 'No, Dar is made for the TV screen and the remote. The phone is only used to send things to the TV.'],
      ['How do I find which version of Dar I have?', 'In Settings → About: it shows the version number, a QR code that opens this site with your phone’s camera, the privacy policy’s address and the contact e-mail. When a newer version is out, a dot shows on the settings button and an «update available» line at the top of the page; the latest version is always behind the download button at the top of this page.'],
      ['Does the app collect my data?', 'No. No account, no ads, no tracking, and what you send from the phone stays on the TV. The details are in the privacy policy.'],
    ],
    conK: 'Contact', conH: 'A question, an idea or a problem?', conP: 'Write to us and we’ll get back to you soon.',
    privL: 'Privacy policy', rights: '© 2026 Dar. All rights reserved.',
    privT: 'Privacy Policy – Dar', back: 'Back to the site',
    nf: 'This page doesn’t exist.', home: 'Home page',
  },
};

function head(t, { title, desc, url, lang, alt, depth }) {
  const a = depth;
  return `<!doctype html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${SEC}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#002868">
<link rel="canonical" href="${url}">
${alt || ''}<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}assets/img/share-${lang}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${a}assets/img/favicon.png">
<link rel="apple-touch-icon" href="${a}assets/img/apple-touch-icon.png">
<link rel="preload" href="${a}assets/fonts/readex-pro-${lang === 'ar' ? 'arabic' : 'latin'}-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a}assets/site.css">
</head>`;
}

function header(t, a, home) {
  const lnk = (h) => (h.endsWith('/') ? `${a}${h}` : `${home}#${h}`);
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${home}" aria-label="${t === T.ar ? 'دار – الصفحة الرئيسية' : 'Dar – home'}"><img src="${a}assets/img/logo.png" alt="" width="40" height="45"></a>
    <nav class="nav" aria-label="${t === T.ar ? 'أقسام الموقع' : 'Site sections'}">
      ${t.nav.map(([h, l]) => `<a href="${lnk(h)}">${l}</a>`).join('\n      ')}
    </nav>
    <a class="lang" href="${a}${t.other}" hreflang="${t.otherLang}" lang="${t.otherLang}">${t.otherL}</a>
  </div>
</header>`;
}

function footer(t, a) {
  return `<footer class="foot">
  <div class="wrap foot-in">
    <img src="${a}assets/img/logo-light.png" alt="${t === T.ar ? 'دار' : 'Dar'}" width="56" height="63">
    <p><a href="mailto:${MAIL}">${MAIL}</a> · <a href="${a}privacy/">${t.privL}</a> · <a href="${a}${t.other}" lang="${t.otherLang}">${t.otherL}</a></p>
    <p class="small">${t.rights}</p>
  </div>
</footer>`;
}

const playBtn = (t) => PLAY
  ? `<a class="btn ghost" href="${PLAY}">${icon('play')}<span>${t.playGo}</span></a>`
  : `<span class="btn ghost soon" aria-disabled="true">${icon('play')}<span>${t.playSoon}</span></span>`;

function page(lang) {
  const t = T[lang];
  const a = t.path;
  const url = SITE + (lang === 'ar' ? '' : 'en/');
  const alt = `<link rel="alternate" hreflang="ar" href="${SITE}">
<link rel="alternate" hreflang="en" href="${SITE}en/">
<link rel="alternate" hreflang="x-default" href="${SITE}">
`;
  const img = (n, w, h) => `${a}assets/img/${n}-${lang}.webp`;
  const tour = t.tour.map((s, i) => `
  <section class="feat${i % 2 ? ' flip' : ''}" id="${s.id}" aria-labelledby="h-${s.id}">
    <div class="wrap feat-in">
      <div class="feat-txt">
        <p class="kicker">${s.k}</p>
        <h2 id="h-${s.id}">${s.h}</h2>
        <p>${s.p}</p>
        <ul class="ticks">${s.li.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
      <figure class="feat-media${s.phone ? ' has-phone' : ''}">
        <div class="tv"><img src="${img(s.img)}" alt="${esc(s.alt)}" width="1600" height="900" loading="lazy" decoding="async"></div>
        ${s.phone ? `<div class="phone"><img src="${img(s.phone)}" alt="${esc(s.phoneAlt)}" width="540" height="960" loading="lazy" decoding="async"></div>` : ''}
        ${s.looks ? `<ul class="looks">${s.looks.map(([n, l]) => `<li><img src="${img(n)}" alt="" width="800" height="450" loading="lazy" decoding="async"><span>${l}</span></li>`).join('')}</ul>` : ''}
      </figure>
    </div>
  </section>`).join('');

  return `${head(t, { title: t.title, desc: t.desc, url, lang, alt, depth: a })}
<body>
${header(t, a, a + (lang === 'ar' ? '' : 'en/'))}
<main id="main">
  <section class="hero" aria-labelledby="h1">
    <div class="wrap hero-in">
      <div class="hero-txt">
        <p class="kicker light">${t.kicker}</p>
        <h1 id="h1">${t.h1}</h1>
        <p class="lead">${t.lead}</p>
        <div class="cta">
          <a class="btn main" href="${APK}">${icon('down')}<span>${t.apk}</span></a>
          ${playBtn(t)}
        </div>
        <p class="tvnote">${icon('tv')}<span>${t.tvNote}</span></p>
        <dl class="facts">${t.facts.map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join('')}</dl>
      </div>
      <div class="hero-media">
        <div class="tv big"><img src="${img('tv-home')}" alt="${esc(t.heroAlt)}" width="1600" height="900" fetchpriority="high"></div>
        <div class="stand" aria-hidden="true"></div>
      </div>
    </div>
  </section>

  <div class="tour-head wrap" id="tour"><p class="kicker">${t.tourK}</p></div>
${tour}

  <section class="more" aria-labelledby="h-more">
    <div class="wrap">
      <h2 id="h-more">${t.moreH}</h2>
      <ul class="cards">${t.more.map(([ic, h, p]) => `
        <li class="card">${icon(ic, 'ic big')}<h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="install" id="install" aria-labelledby="h-ins">
    <div class="wrap">
      <p class="kicker">${t.insK}</p>
      <h2 id="h-ins">${t.insH}</h2>
      <ol class="ways">${t.ins.map(([ic, h, p], i) => `
        <li class="way"><span class="num">${i + 1}</span>${icon(ic, 'ic big')}<h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ol>
      <div class="cta center">
        <a class="btn main" href="${APK}">${icon('down')}<span>${t.apk}</span></a>
        ${playBtn(t)}
      </div>
      <p class="tvnote on-light">${icon('tv')}<span>${t.tvNote}</span></p>
      <p class="note">${t.insNote}</p>
    </div>
  </section>

  <section class="remote" id="remote" aria-labelledby="h-rem">
    <div class="wrap remote-in">
      <div>
        <p class="kicker light">${t.remK}</p>
        <h2 id="h-rem">${t.remH}</h2>
      </div>
      <dl class="keys">${t.rem.map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
  </section>

  <section class="faq" id="faq" aria-labelledby="h-faq">
    <div class="wrap narrow">
      <p class="kicker">${t.faqK}</p>
      <h2 id="h-faq">${t.faqH}</h2>
      ${t.faq.map(([q, ans]) => `<details><summary>${q}</summary><p>${ans}</p></details>`).join('\n      ')}
    </div>
  </section>

  <section class="contact" id="contact" aria-labelledby="h-con">
    <div class="wrap narrow center">
      ${icon('mail', 'ic huge')}
      <p class="kicker">${t.conK}</p>
      <h2 id="h-con">${t.conH}</h2>
      <p>${t.conP}</p>
      <a class="btn main" href="mailto:${MAIL}" dir="ltr">${MAIL}</a>
    </div>
  </section>
</main>
${footer(t, a)}
</body>
</html>
`;
}

// The privacy policy: both languages on one page, the URL given to Google Play.
const PRIV = {
  ar: `<h1>سياسة الخصوصية لتطبيق «دار»</h1>
<p class="date">آخر تحديث: 30 ديسمبر 2026</p>
<p>«دار» تطبيق لأجهزة التلفاز بنظام Android TV، يعرض الساعة والتاريخ ومواقيت الصلاة والأذكار والقرآن الكريم وخلفيات الشاشة. توضح هذه الصفحة ما يتعامل معه التطبيق من بيانات.</p>
<h2>ما لا نجمعه</h2>
<ul>
  <li>لا يوجد حساب ولا تسجيل دخول.</li>
  <li>لا إعلانات، ولا أدوات تحليل أو تتبّع، ولا معرّف إعلانات.</li>
  <li>لا يملك المطوّر أي خادم يستقبل بياناتك، ولا يحتفظ بأي بيانات عنك.</li>
</ul>
<h2>ما يبقى في التلفاز</h2>
<p>الإعدادات، والمدينة المختارة، والصور والرسائل والأذكار التي تُرسل من الجوال، تُحفظ في ذاكرة التلفاز وحده. تنتقل من الجوال إلى التلفاز مباشرة داخل شبكة البيت، بعد إدخال رمز ربط من أربعة أرقام يظهر على شاشة التلفاز، ولا تُرفع إلى الإنترنت. تُحذف بحذفها من التطبيق، أو بحذف التطبيق أو بياناته من إعدادات التلفاز.</p>
<h2>ما يتصل بالإنترنت</h2>
<ul>
  <li><b>درجة الحرارة:</b> يرسل التلفاز إحداثيات المدينة المختارة (لا موقع الجهاز) إلى خدمة الطقس Open-Meteo لعرض درجة الحرارة الحالية. يمكن إيقاف ذلك من الإعدادات.</li>
  <li><b>مواقيت الصلاة في السعودية:</b> يرسل التلفاز إحداثيات المدينة المختارة (لا موقع الجهاز) إلى خادم تقويم أم القرى الرسمي التابع لمدينة الملك عبدالعزيز للعلوم والتقنية، مرة واحدة في السنة، ليجلب مواقيت السنة ويحفظها.</li>
  <li><b>الأخبار والمباريات:</b> إن اخترت «الأخبار والمواقيت» بجانب الساعة، يجلب التلفاز عناوين الأخبار من المصادر التي تختارها في الإعدادات (مثل العربية والحدث والإخبارية والشرق للأخبار وCNBC عربية وسكاي نيوز عربية والجزيرة نت وBBC وCNBC)، وعناوين العربية والحدث والإخبارية وCNBC عربية وCNBC تأتي عبر بحث أخبار Google (Google News) في مواقعها، ومباريات اليوم وشعارات الأندية من 365Scores، ومن ESPN إن تعذّر، وشعار كل مصدر من موقعه الرسمي (وشعارات بعض المصادر، مثل BBC والعربية والجزيرة نت وCNBC، محفوظة في التطبيق نفسه). يُرسل إلى 365Scores المنطقة الزمنية للجهاز ليعرض مواعيد المباريات بتوقيتك، ولا يُرسل إليها ولا إلى Google ولا إلى المصادر الأخرى شيء عنك ولا عن مدينتك.</li>
  <li><b>القرآن الكريم:</b> تُشغَّل التلاوات من خوادم mp3quran.net.</li>
  <li><b>التحديثات:</b> النسخة المحمّلة من هذا الموقع تسأل GitHub مرة في اليوم عن رقم آخر نسخة من «دار»، لتنبّهك في الإعدادات ← «عن التطبيق» إن صدر تحديث. لا يُرسل في هذا الطلب شيء عنك ولا عن جهازك ولا عن مدينتك. نسخة Google Play لا تفعل ذلك، لأن المتجر يحدّثها بنفسه.</li>
  <li><b>القنوات ومقاطع يوتيوب:</b> إن اخترت قناة من الإنترنت أو مقطع يوتيوب، يُشغَّل من مصدره، ويوتيوب عبر مشغّله الرسمي (youtube-nocookie.com).</li>
</ul>
<p>هذه الخدمات تتلقى عنوان IP الخاص بالاتصال كأي موقع على الإنترنت، وتخضع لسياسات الخصوصية الخاصة بها.</p>
<h2>صلاحيات التطبيق</h2>
<ul>
  <li><b>الإنترنت والشبكة:</b> للخدمات أعلاه، وليستقبل التلفاز ما يُرسل من الجوال داخل شبكة البيت.</li>
  <li><b>قائمة قنوات التلفاز:</b> فقط إن اخترت عرض قناة من مداخل التلفاز بجانب الساعة. تُستخدم داخل التلفاز ولا تُرسل لأي جهة.</li>
  <li><b>التطبيقات المثبّتة:</b> ليختار المستخدم تطبيقات يثبّتها في صف التطبيقات، أو يفتح أيًّا منها من زر «التطبيقات». لا تُرسل القائمة لأي جهة.</li>
  <li><b>المنبّهات والتشغيل في الخلفية:</b> ليُرفع الأذان في وقت كل صلاة حتى والتلفاز على تطبيق آخر. تُحفظ مواقيت الأيام القادمة داخل التلفاز، ويعمل التشغيل في الخلفية مدة الأذان فقط.</li>
  <li><b>التشغيل عند بدء التلفاز والظهور فوق التطبيقات:</b> فقط إن فعّلت «افتح دار عند تشغيل التلفاز» وسمحت به من إعدادات التلفاز.</li>
</ul>
<h2>الأطفال</h2>
<p>التطبيق غير موجّه للأطفال، ولا يجمع بيانات من أي مستخدم.</p>
<h2>هذا الموقع</h2>
<p>هذا الموقع صفحات ثابتة على GitHub Pages، بلا ملفات تعريف ارتباط ولا أدوات تحليل.</p>
<h2>التواصل</h2>
<p>لأي سؤال عن الخصوصية: <a href="mailto:${MAIL}">${MAIL}</a></p>`,
  en: `<h1>Privacy Policy for Dar</h1>
<p class="date">Last updated: 30 December 2026</p>
<p>Dar is an Android TV app that shows the clock and dates, prayer times, adhkar, the Holy Quran and screen backgrounds. This page explains what data the app handles.</p>
<h2>What we do not collect</h2>
<ul>
  <li>There is no account and no sign-in.</li>
  <li>No ads, no analytics or tracking tools, and no advertising ID.</li>
  <li>The developer runs no server that receives your data and keeps no data about you.</li>
</ul>
<h2>What stays on the TV</h2>
<p>The settings, the chosen city, and the photos, notes and adhkar sent from a phone are stored on the TV alone. They go from the phone straight to the TV inside the home network, after entering a four-digit pairing code shown on the TV screen, and are never uploaded to the internet. They are deleted by removing them in the app, or by uninstalling the app or clearing its data in the TV's settings.</p>
<h2>What reaches the internet</h2>
<ul>
  <li><b>Temperature:</b> the TV sends the coordinates of the chosen city (not the device's location) to the Open-Meteo weather service to show the current temperature. This can be turned off in the settings.</li>
  <li><b>Prayer times in Saudi Arabia:</b> once a year, the TV sends the coordinates of the chosen city (not the device's location) to the server of the official Umm al-Qura calendar, run by King Abdulaziz City for Science and Technology (KACST), to fetch the year's times and keep them.</li>
  <li><b>News and matches:</b> if you choose «News and prayer times» beside the clock, the TV fetches headlines from the sources you choose in the settings (such as Al Arabiya, Al Hadath, Al Ekhbariya, Asharq News, CNBC Arabia, Sky News Arabia, Al Jazeera, Arab News, the BBC and CNBC); the Al Arabiya, Al Hadath, Al Ekhbariya, CNBC Arabia and CNBC headlines come through a Google News search of their websites. It fetches today's matches and the clubs' logos from 365Scores, or from ESPN when it cannot answer, and each source's logo from its own website (some sources' logos, such as the BBC's, Al Arabiya's, Al Jazeera's and CNBC's, are kept in the app itself). 365Scores is sent the device's time zone, so kickoff times show in your time; nothing about you or your city is sent to it, to Google or to the other sources.</li>
  <li><b>The Holy Quran:</b> recitations are played from mp3quran.net's servers.</li>
  <li><b>Updates:</b> the version downloaded from this website asks GitHub once a day for the number of Dar's latest version, to let you know in Settings → About when an update is out. Nothing about you, your device or your city is sent with it. The Google Play version doesn't do this, as the store updates it itself.</li>
  <li><b>Channels and YouTube videos:</b> if you choose an internet channel or a YouTube video, it plays from its source, and YouTube through its official player (youtube-nocookie.com).</li>
</ul>
<p>These services receive the connection's IP address, as any website does, and are subject to their own privacy policies.</p>
<h2>App permissions</h2>
<ul>
  <li><b>Internet and network:</b> for the services above, and so the TV can receive what a phone sends inside the home network.</li>
  <li><b>The TV's channel list:</b> only if you choose to show one of the TV's inputs beside the clock. It is used on the TV and sent nowhere.</li>
  <li><b>Installed apps:</b> so you can pick apps to pin in the apps row, or open any of them from the “Apps” key. The list is sent nowhere.</li>
  <li><b>Alarms and background playback:</b> so the adhan sounds at each prayer time even while the TV is on another app. The coming days’ times are kept on the TV, and background playback runs only for the adhan.</li>
  <li><b>Starting with the TV and showing over other apps:</b> only if you turn on “Open Dar when the TV turns on” and allow it in the TV’s settings.</li>
</ul>
<h2>Children</h2>
<p>The app is not directed at children and collects no data from any user.</p>
<h2>This website</h2>
<p>This website is static pages on GitHub Pages, with no cookies and no analytics.</p>
<h2>Contact</h2>
<p>For any privacy question: <a href="mailto:${MAIL}">${MAIL}</a></p>`,
};

function privacy() {
  const t = T.ar;
  return `${head(t, { title: 'سياسة الخصوصية – دار | Privacy Policy – Dar', desc: 'سياسة الخصوصية لتطبيق دار لأجهزة Android TV. Privacy policy for the Dar Android TV app.', url: SITE + 'privacy/', lang: 'ar', depth: '../' })}
<body>
${header(t, '../', '../')}
<main id="main" class="doc">
  <div class="wrap narrow">
    <nav class="jump" aria-label="اللغة / Language"><a href="#ar">العربية</a><a href="#en" lang="en">English</a></nav>
    <article id="ar" dir="rtl" lang="ar">
${PRIV.ar}
    </article>
    <article id="en" dir="ltr" lang="en">
${PRIV.en}
    </article>
  </div>
</main>
${footer(t, '../')}
</body>
</html>
`;
}

function apk() {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>dar-tv-site.apk</title>
<meta name="robots" content="noindex">
${SEC}
<link rel="stylesheet" href="../assets/site.css">
<meta http-equiv="refresh" content="0; url=${APK}">
<link rel="canonical" href="${APK}">
</head>
<body class="doc center">
<p>جارٍ تنزيل «دار»… <a href="${APK}">dar-tv-site.apk</a></p>
<p lang="en" dir="ltr">Downloading Dar… <a href="${APK}">dar-tv-site.apk</a></p>
</body>
</html>
`;
}

function notFound() {
  const t = T.ar;
  return `${head(t, { title: 'دار – 404', desc: t.desc, url: SITE + '404.html', lang: 'ar', depth: '/dar-tv-site/' })}
<body>
${header(t, '/dar-tv-site/', '/dar-tv-site/')}
<main id="main" class="doc center">
  <div class="wrap narrow">
    <h1>404</h1>
    <p>${T.ar.nf} <a href="/dar-tv-site/">${T.ar.home}</a></p>
    <p lang="en" dir="ltr">${T.en.nf} <a href="/dar-tv-site/en/">${T.en.home}</a></p>
  </div>
</main>
${footer(t, '/dar-tv-site/')}
</body>
</html>
`;
}

const out = (p, s) => { const f = join(ROOT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); console.log('wrote', p); };
out('index.html', page('ar'));
out('en/index.html', page('en'));
out('privacy/index.html', privacy());
out('apk/index.html', apk());
out('404.html', notFound());
