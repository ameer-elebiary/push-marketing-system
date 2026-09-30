import { PRODUCT_NAME, PRODUCT_TAGLINE } from "../brand/identity";

// src/ui/landing-copy.ts
//
// Every word on the marketing pages (landing, pricing, their nav and footer), in
// three versions: English, MSA for the Gulf and the pan-Arab default, and
// Egyptian. The Arabic is docs/landing-ar.md, reviewed and final: change it there
// first. Prices are NOT here -- the pricing cards read src/billing/plans.ts and
// fill the {p}/{sar}/{aed}/{n} slots below.

export type Locale = "en" | "ar" | "eg";
export type MarketingPage = "home" | "pricing";

export var PATHS: Record<Locale, Record<MarketingPage, string>> = {
  en: { home: "/", pricing: "/pricing" },
  ar: { home: "/ar", pricing: "/ar/pricing" },
  eg: { home: "/ar/eg", pricing: "/ar/eg/pricing" },
};
export var HTML_LANG: Record<Locale, string> = { en: "en", ar: "ar", eg: "ar-EG" };
/** The same page in every language, for <link rel="alternate" hreflang>. */
export var alternates = (page: MarketingPage) => [
  { hreflang: "en", href: PATHS.en[page] },
  { hreflang: "ar", href: PATHS.ar[page] },
  { hreflang: "ar-EG", href: PATHS.eg[page] },
  { hreflang: "x-default", href: PATHS.en[page] },
];
/** The language links each version shows: the other language, and the other Arabic. */
export var SWITCH: Record<Locale, Array<{ to: Locale; label: string; region?: boolean }>> = {
  en: [{ to: "ar", label: "العربية" }],
  ar: [{ to: "eg", label: "المصرية", region: true }, { to: "en", label: "English" }],
  eg: [{ to: "ar", label: "الفصحى", region: true }, { to: "en", label: "English" }],
};

// Plural forms keyed by Intl.PluralRules category ({n} is the figure). Arabic
// needs one/two/few/many/other; English one/other.
export type Forms = { one?: string; two?: string; few?: string; many?: string; other: string; unlimited: string };

const EN = {
  meta: {
    title: `${PRODUCT_NAME} — ${PRODUCT_TAGLINE}`,
    description: `${PRODUCT_NAME} writes your posts, gets them approved and published, and shows what each one earned — revenue, not reach.`,
    pricingTitle: `Pricing — ${PRODUCT_NAME}`,
    pricingDescription: "Start free. Plans for one brand up to a whole agency, priced in US dollars.",
  },
  nav: { how: "How it works", pricing: "Pricing", login: "Log in", start: "Start free" },
  hero: {
    l1: "Revenue,", l2: "not reach.",
    sub: `${PRODUCT_NAME} writes your posts, gets them approved and published, and shows what each one earned.`,
    cta: "Start free", cta2: "See how it works",
  },
  steps: {
    labels: ["", "Draft", "In review", "Scheduled", "Live"],
    h2: "Four steps. Every post, every time.",
    lede: "Every post shows where it is and who it is waiting on, on every screen. Nothing slips, nothing goes out unapproved.",
    items: [
      "Written in your brand's voice, from your website or your notes.",
      "Nothing goes out until the right person approves it.",
      "Out on time where mrkd posts for you. On Instagram and TikTok, a reminder with the post ready to paste.",
      "Measured in money, post by post, bio link included.",
    ],
  },
  proof: {
    h2: "Every post, with what it earned.",
    lede: "Spend and revenue you record per post, clicks from your tracked links, reactions from the channel. Nothing is modelled, so the number you show your boss or your client is the real one.",
    aria: "Example: a week of posts and what each earned, $410 on $150 of spend",
    card: "An example week", badge: "Example", foot: "Earned on $150 of spend", join: ", ",
    rows: [
      { body: "Weekend plans? Start them here. New single-origin just dropped.", note: "spent $40" },
      { body: "Your laptop, our Wi-Fi and a flat white.", note: "spent $30" },
      { body: "We roast Monday, it's on your desk Wednesday.", note: "spent $80" },
      { body: "POV: the cafe that lets you stay all day." },
    ],
  },
  desk: {
    h2: "Your team's desk, every morning.",
    lede: "It opens on what needs you and what the posts earned. One login runs every brand you manage.",
    aria: "Example of the Studio screen: 2 posts need you, posts earned $1,030 in 30 days",
    badge: "An example morning",
  },
  lang: {
    h2: "Writes in your customers' language.",
    lede: "Set once per brand. English and Arabic today, in Egyptian, Saudi or Modern Standard register. More languages as we grow.",
    note: "",
    sample: { label: "مصري · تيليجرام", body: "ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد." },
  },
  teams: {
    h2: "Built for in-house teams and agencies",
    inhouse: "In-house teams", agencies: "Agencies",
    inList: ["Every brand you own, under one login", "You decide who signs off, and when", "Revenue per post, for leadership", "An audit trail of every change"],
    agList: ["Each client in its own brand workspace", "Reviewer roles across your team", "White-labelled reports and client dashboards", "Export a client's data whenever you need to"],
  },
  occasions: {
    h2: "Every season on your calendar, a month early.",
    lede: "mrkd knows the dates your market plans around: Ramadan and Eid, national days, White Friday or Black Friday, and more. A month before each one, it shows up in Studio. One click drafts a three-post campaign, and each post goes through review like any other.",
    small: "Pick your market in Settings: Egypt, Saudi Arabia, UAE, Qatar, Kuwait, Bahrain or Oman, or Global. Until you do, mrkd goes by where you signed up. Islamic dates are marked \"expected\", because the moon sighting can move them a day.",
  },
  bio: {
    h2: "A bio link that counts your visits.",
    lede: "Instagram and TikTok don't allow links in posts, so visits get lost on the way. On paid plans, mrkd gives each brand a link-in-bio page where every link is tracked. You see where each visit came from and tie it to sales.",
  },
  review: {
    h2: "Send your client a review link on WhatsApp.",
    lede: "The link opens the posts waiting for their view. No account needed. They say \"Looks good\" or ask for changes, and you get a note. Their answer never approves, changes or publishes a post. Approval stays with your team.",
  },
  start: {
    h2: "See it with a real brand first.",
    lede: "Free to start. Your account comes with a sample workspace: a finished brand with its posts, approvals and numbers.",
    checks: ["Look around the sample brand before you set up your own", "Learns your brand from your website in about 30 seconds", "Measures every post in money, not likes"],
    errs: { taken: "That email already has an account. Log in instead.", creds: "Wrong email or password.", input: "Check the details: the password needs at least 8 characters.", many: "Too many tries. Wait a few minutes and try again.", other: "Something went wrong. Try again." },
    su: { h: "Start free", sub: "Set up your workspace in two minutes.", company: "Company name", email: "Email", password: "Password", submit: "Create account",
      agree: ["By creating an account you agree to the ", "Terms", " and ", "Privacy Policy", "."], have: "Already have an account? ", login: "Log in" },
    li: { h: "Welcome back", sub: "Log in to your workspace.", email: "Email", password: "Password", forgot: "Forgot your password?", submit: "Log in",
      new: "New here? ", create: "Create an account" },
  },
  footer: {
    tagline: PRODUCT_TAGLINE, product: "Product", pricing: "Pricing", help: "Help", start: "Start free", login: "Log in",
    legal: "Legal", terms: "Terms of Service", privacy: "Privacy Policy", dpa: "Data Processing Addendum", all: "All legal documents",
    contact: "Contact", rights: ". All rights reserved.", operated: "Operated from ",
  },
  consent: { label: "Cookie notice", h: "Cookies.", body: " We use a single strictly-necessary cookie to keep you signed in. We run no advertising cookies, no third-party tracking, and no analytics.", link: "Read our Privacy Policy", ok: "Got it" },
  pricing: {
    h1: "Start free. Upgrade when it pays for itself.",
    lede: "One brand or a whole agency: the same product, with higher limits as you grow. No card to start, and every account comes with a sample brand to look around.",
    trustH2: "No lock-in. Cancel anytime. Your data stays yours.",
    trust1: "Paid plans add click tracking on your links, and with it the link-in-bio page. Beyond that, higher plans only lift the limits.",
    trust2: "Start free and upgrade in-app from Settings whenever a plan pays for itself.",
    rec: "Recommended", start: "Start free", startUp: "Start free, upgrade in-app",
    notOnSale: "Paid plans are not on sale yet. Everyone starts on Free today.",
    perMonth: "{p}/mo", annual: "or {p}/mo billed yearly", local: "about SAR {sar} or AED {aed}, plus VAT where it applies",
    clicks: "Click tracking on your links",
    brands: { one: "{n} brand", other: "{n} brands", unlimited: "Unlimited brands" } as Forms,
    gens: { other: "{n} AI-drafted posts a month", unlimited: "Unlimited AI-drafted posts a month" } as Forms,
    members: { one: "{n} team member", other: "{n} team members", unlimited: "Unlimited team members" } as Forms,
    channels: { one: "{n} channel", other: "{n} channels", unlimited: "Unlimited channels" } as Forms,
  },
};
export type Copy = typeof EN;

// Shared by both Arabic versions: footer legal lines are MSA on both pages
// (docs/landing-ar.md section 13), and the mockup-free parts that do not differ.
const AR_FOOTER = {
  product: "المنتج", pricing: "الأسعار", help: "المساعدة", start: "ابدأ مجانًا", login: "تسجيل الدخول",
  legal: "الشؤون القانونية", terms: "شروط الخدمة", privacy: "سياسة الخصوصية", dpa: "ملحق معالجة البيانات",
  contact: "تواصل معنا", rights: ". جميع الحقوق محفوظة.", operated: "يُدار من ",
};

const AR: Copy = {
  meta: {
    title: "تسويق تُقاس نتائجه بالإيرادات | mrkd",
    description: "يكتب mrkd منشوراتك بأسلوب علامتك، ويتابعها حتى الاعتماد والنشر، ثم يضع أمامك ما حققه كل منشور من إيرادات. إيرادات، لا مجرد وصول. ابدأ مجانًا.",
    pricingTitle: "الأسعار والباقات | mrkd",
    pricingDescription: "ابدأ مجانًا. باقات تناسب علامة تجارية واحدة أو وكالة كاملة، والأسعار بالدولار الأمريكي.",
  },
  nav: { how: "كيف يعمل", pricing: "الأسعار", login: "تسجيل الدخول", start: "ابدأ مجانًا" },
  hero: {
    l1: "إيرادات،", l2: "لا مجرد وصول.",
    sub: "يكتب mrkd منشوراتك بأسلوب علامتك، ويتابعها حتى الاعتماد والنشر، ثم يضع أمامك ما حققه كل منشور من إيرادات.",
    cta: "ابدأ مجانًا", cta2: "تعرّف على طريقة العمل",
  },
  steps: {
    labels: ["", "مسودة", "قيد المراجعة", "مجدول", "تم النشر"],
    h2: "أربع مراحل. لكل منشور، في كل مرة.",
    lede: "في كل شاشة، ترى أين وصل كل منشور وبانتظار مَن. لا شيء يفوتك، ولا يُنشر شيء دون اعتماد.",
    items: [
      "تُكتب بأسلوب علامتك التجارية، انطلاقًا من موقعك الإلكتروني أو ملاحظاتك.",
      "لا يُنشر شيء قبل أن يعتمده الشخص المخول.",
      "يُنشر في موعده على المنصات التي ينشر عليها mrkd مباشرة. أما المنصات الأخرى، مثل إنستغرام وتيك توك وفيسبوك، فيصلك تذكير في الموعد والمنشور جاهز للنسخ واللصق.",
      "يُقاس بالإيرادات، منشورًا تلو الآخر، بما في ذلك رابط البايو.",
    ],
  },
  proof: {
    h2: "كل منشور، ومعه ما حققه.",
    lede: "تسجل الإنفاق والإيرادات لكل منشور، وتأتي النقرات من روابطك المتتبَّعة، والتفاعل من المنصة نفسها. لا تقديرات ولا نماذج افتراضية، فالرقم الذي تعرضه على إدارتك أو عميلك هو الرقم الفعلي.",
    aria: "مثال: أسبوع من المنشورات وما حققه كل منها، \u200e$410 مقابل إنفاق \u200e$150",
    card: "مثال: أسبوع من المنشورات", badge: "مثال", foot: "الإيرادات مقابل إنفاق \u200e$150", join: "، ",
    rows: [
      { body: "وش خطتك للويكند؟ ابدأها من عندنا. وصلنا بن مختص جديد من مزرعة واحدة.", note: "إنفاق \u200e$40" },
      { body: "جيب لابتوبك، والواي فاي علينا، والفلات وايت جاهز.", note: "إنفاق \u200e$30" },
      { body: "نحمّص يوم الاثنين، ويوصل لمكتبك يوم الأربعاء.", note: "إنفاق \u200e$80" },
      { body: "الكوفي اللي تقعد فيه طول اليوم وما أحد يستعجلك." },
    ],
  },
  desk: {
    h2: "أول ما يراه فريقك كل صباح.",
    lede: "تفتح الشاشة على ما ينتظر قرارك، وعلى ما حققته المنشورات من إيرادات. وبتسجيل دخول واحد تدير كل العلامات التجارية التي تتولاها.",
    aria: "مثال لشاشة الاستوديو: منشوران بانتظارك، وحققت المنشورات \u200e$1,030 خلال 30 يومًا",
    badge: "مثال: صباح يوم عمل",
  },
  lang: {
    h2: "يكتب بلغة عملائك.",
    lede: "تحدد اللغة مرة واحدة لكل علامة تجارية: الإنجليزية أو العربية، باللهجة المصرية أو السعودية أو بالفصحى، أو باللغتين معًا. والمحتوى العربي يُكتب بالعربية من الأساس، لا ترجمةً. ولغات أخرى في الطريق.",
    note: "واجهة المنصة بالإنجليزية، والمحتوى بالعربية أو الإنجليزية حسب اختيارك.",
    sample: { label: "سعودي · تيليجرام", body: "وش خطتك للويكند؟ ابدأها من عندنا. وصلنا بن مختص جديد من مزرعة واحدة." },
  },
  teams: {
    h2: "مصمم لفرق التسويق الداخلية وللوكالات.",
    inhouse: "فرق التسويق الداخلية", agencies: "الوكالات",
    inList: ["جميع علاماتك التجارية بتسجيل دخول واحد", "أنت تحدد مَن يعتمد، ومتى", "إيرادات كل منشور، واضحة أمام الإدارة", "سجل تدقيق لكل تعديل"],
    agList: ["لكل عميل مساحة عمل مستقلة لعلامته", "أدوار مراجعة موزعة على فريقك", "تقارير ولوحات متابعة للعملاء بهوية وكالتك", "تصدير بيانات أي عميل متى احتجت"],
  },
  occasions: {
    h2: "مواسمك على التقويم قبل أن تحل.",
    lede: "يعرف mrkd مواسم سوقك، حسب السوق الذي تختاره في الإعدادات: رمضان، والعيدان، ورأس السنة الهجرية، والجمعة البيضاء، ويوم التأسيس واليوم الوطني السعودي، واليوم الوطني الإماراتي والقطري. تظهر المناسبة في الاستوديو قبل موعدها بشهر، وبنقرة واحدة تُكتب لك مسودات حملة من 3 منشورات، تمر بالمراجعة والاعتماد كأي منشور.",
    small: "إلى أن تختار سوقك، يعتمد mrkd على البلد الذي أنشأت منه حسابك. التواريخ الهجرية محسوبة وفق تقويم أم القرى وموسومة بـ«متوقَّع»، إذ قد تقدمها رؤية الهلال أو تؤخرها يومًا.",
  },
  bio: {
    h2: "رابط بايو يُحصي زياراتك.",
    lede: "لا يتيح إنستغرام وتيك توك وضع روابط داخل المنشورات، فتضيع الزيارات بين المنصة والمتجر. في الباقات المدفوعة، يُنشئ mrkd لكل علامة تجارية صفحة رابط بايو، وكل رابط فيها متتبَّع، فتعرف مصدر كل زيارة وتربطها بالمبيعات.",
  },
  review: {
    h2: "أرسل لعميلك رابط المراجعة عبر واتساب.",
    lede: "يضم الرابط المنشورات التي تنتظر رأيه. يفتحه دون إنشاء حساب، فيرد بـ«لا ملاحظات» أو يطلب تعديلات، ويصلك إشعار. رده لا يعتمد أي منشور ولا يعدله ولا ينشره؛ يبقى الاعتماد بيد فريقك.",
  },
  start: {
    h2: "جرّبه أولًا على علامة تجارية جاهزة.",
    lede: "البدء مجاني، ويضم حسابك مساحة عمل تجريبية: علامة تجارية جاهزة بمنشوراتها واعتماداتها وأرقامها التجريبية.",
    checks: ["استكشف العلامة التجريبية قبل إعداد علامتك", "يتعرف على علامتك من موقعك الإلكتروني في نحو 30 ثانية", "يقيس كل منشور بإيراداته، لا بالإعجابات"],
    errs: { taken: "هذا البريد الإلكتروني مسجّل بالفعل. سجّل الدخول بدلًا من ذلك.", creds: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", input: "تحقّق من البيانات: كلمة المرور 8 أحرف على الأقل.", many: "محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.", other: "حدث خطأ. حاول مرة أخرى." },
    su: { h: "ابدأ مجانًا", sub: "جهّز مساحة عملك في دقيقتين.", company: "اسم الشركة", email: "البريد الإلكتروني", password: "كلمة المرور", submit: "إنشاء حساب",
      agree: ["بإنشاء حسابك، توافق على ", "الشروط", " و", "سياسة الخصوصية", "."], have: "لديك حساب؟ ", login: "سجّل الدخول" },
    li: { h: "مرحبًا بعودتك", sub: "سجّل الدخول إلى مساحة عملك.", email: "البريد الإلكتروني", password: "كلمة المرور", forgot: "نسيت كلمة المرور؟", submit: "تسجيل الدخول",
      new: "جديد هنا؟ ", create: "أنشئ حسابًا" },
  },
  footer: { ...AR_FOOTER, tagline: "تسويق تُقاس نتائجه.", all: "جميع المستندات القانونية" },
  consent: { label: "إشعار ملفات تعريف الارتباط", h: "ملفات تعريف الارتباط.", body: " نستخدم ملف تعريف ارتباط واحدًا فقط، وهو ضروري لإبقائك مسجّلًا الدخول. لا نستخدم ملفات تعريف ارتباط إعلانية، ولا تتبعًا من أطراف خارجية، ولا أدوات تحليل.", link: "اطّلع على سياسة الخصوصية", ok: "حسنًا" },
  pricing: {
    h1: "ابدأ مجانًا، وانتقل إلى باقة مدفوعة حين تُثبت المنصة جدواها.",
    lede: "سواء كنت تدير علامة واحدة أو وكالة بعملائها، فالمنصة واحدة، وتتسع حدودها مع توسع أعمالك. التسجيل لا يتطلب بطاقة دفع، وفي كل حساب علامة تجريبية جاهزة للاستكشاف.",
    trustH2: "بلا التزام. يمكنك الإلغاء متى شئت. بياناتك ملكك.",
    trust1: "تضيف الباقات المدفوعة تتبع النقرات على روابطك، ومعه صفحة رابط البايو. وفيما عدا ذلك، ترفع الباقات الأعلى الحدود فقط.",
    trust2: "ابدأ مجانًا، وانتقل إلى باقة أعلى من الإعدادات داخل المنصة متى أثبتت جدواها.",
    rec: "موصى بها", start: "ابدأ مجانًا", startUp: "ابدأ مجانًا، وانتقل إلى باقة أعلى من داخل المنصة",
    notOnSale: "الباقات المدفوعة غير متاحة للشراء بعد. تبدأ جميع الحسابات حاليًا بالباقة المجانية.",
    perMonth: "{p} شهريًا", annual: "أو {p} شهريًا عند الدفع السنوي", local: "نحو {sar} ر.س أو {aed} د.إ، تُضاف إليها ضريبة القيمة المضافة حيثما انطبقت",
    clicks: "تتبع النقرات على روابطك",
    brands: { one: "علامة تجارية واحدة", two: "علامتان تجاريتان", few: "{n} علامات تجارية", other: "{n} علامة تجارية", unlimited: "عدد غير محدود من العلامات التجارية" },
    gens: { one: "مسودة منشور واحدة بالذكاء الاصطناعي شهريًا", two: "مسودتا منشور بالذكاء الاصطناعي شهريًا", few: "{n} مسودات منشور بالذكاء الاصطناعي شهريًا", other: "{n} مسودة منشور بالذكاء الاصطناعي شهريًا", unlimited: "عدد غير محدود من مسودات المنشورات بالذكاء الاصطناعي" },
    members: { one: "عضو واحد في الفريق", two: "عضوان في الفريق", few: "{n} أعضاء في الفريق", many: "{n} عضوًا في الفريق", other: "{n} عضو في الفريق", unlimited: "عدد غير محدود من أعضاء الفريق" },
    channels: { one: "قناة واحدة", two: "قناتان", few: "{n} قنوات", other: "{n} قناة", unlimited: "عدد غير محدود من القنوات" },
  },
};

const EG: Copy = {
  meta: {
    title: "تسويق تقدر تقيسه بالفلوس | mrkd",
    description: "بوستاتك بتتكتب وتتعتمد وتتنشر، وتعرف كل بوست فيهم جاب كام. إيرادات، مش مجرد وصول. ابدأ مع mrkd مجانًا.",
    pricingTitle: "الأسعار | mrkd",
    pricingDescription: "ابدأ مجانًا. باقات من براند واحد لحد وكالة كاملة، والأسعار بالدولار الأمريكي.",
  },
  nav: { how: "إزاي بيشتغل", pricing: "الأسعار", login: "تسجيل الدخول", start: "ابدأ مجانًا" },
  hero: {
    l1: "إيرادات،", l2: "مش مجرد وصول.",
    sub: "mrkd بيكتب بوستاتك، ويمشّيها لحد الموافقة والنشر، وفي الآخر يقولك كل بوست جاب كام.",
    cta: "ابدأ مجانًا", cta2: "شوف إزاي بيشتغل",
  },
  steps: {
    labels: ["", "مسودة", "في المراجعة", "مجدول", "اتنشر"],
    h2: "أربع خطوات. لكل بوست، كل مرة.",
    lede: "في أي شاشة، هتعرف كل بوست وصل لفين ومستني مين. مفيش حاجة بتقع من إيدك، ومفيش بوست بيتنشر من غير موافقة.",
    items: [
      "مكتوبة بنفس أسلوب البراند بتاعك، من موقعك أو من ملاحظاتك.",
      "مفيش حاجة بتطلع قبل ما الشخص المسؤول يوافق عليها.",
      "بينزل في ميعاده على المنصات اللي mrkd بينشر عليها بنفسه. أما المنصات التانية، زي إنستجرام وتيك توك وفيسبوك، فبيوصلك تنبيه في الميعاد والبوست جاهز تنسخه وتنزّله.",
      "بيتقاس بالفلوس، بوست ورا بوست، ولينك البايو كمان.",
    ],
  },
  proof: {
    h2: "كل بوست، وجنبه جاب كام.",
    lede: "المصروف والإيراد بتسجّلهم إنت لكل بوست، والكليكات جاية من لينكاتك المتتبَّعة، والتفاعل من المنصة نفسها. مفيش أرقام تقديرية ولا تخمين، فالرقم اللي بتعرضه على مديرك أو عميلك هو الرقم الحقيقي.",
    aria: "مثال: أسبوع بوستات وكل بوست جاب كام، \u200e$410 على مصروف \u200e$150",
    card: "مثال: أسبوع بوستات", badge: "مثال", foot: "اللي دخل على مصروف \u200e$150", join: "، ",
    rows: [
      { body: "ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد.", note: "اتصرف عليه \u200e$40" },
      { body: "هات اللابتوب، والواي فاي علينا، والفلات وايت جاهز.", note: "اتصرف عليه \u200e$30" },
      { body: "بنحمّص الاتنين، ويوصلك على مكتبك الأربع.", note: "اتصرف عليه \u200e$80" },
      { body: "الكافيه اللي محدش هيقولك فيه «يلا بقى»." },
    ],
  },
  desk: {
    h2: "أول حاجة فريقك بيشوفها الصبح.",
    lede: "أول ما تفتح، تلاقي اللي مستنيك، وتشوف البوستات جابت كام. وبتسجيل دخول واحد تدير كل البراندات اللي معاك.",
    aria: "مثال لشاشة الاستوديو: بوستين مستنيينك، والبوستات جابت \u200e$1,030 في 30 يوم",
    badge: "مثال: صباح عادي",
  },
  lang: {
    h2: "بيكتب بلغة عملائك.",
    lede: "بتختار اللغة مرة واحدة لكل براند: إنجليزي أو عربي، بالمصري أو السعودي أو الفصحى، أو الاتنين مع بعض. والبوست العربي بيتكتب عربي من الأول، مش مترجم. ولغات تانية جاية مع الوقت.",
    note: "واجهة البرنامج بالإنجليزي، والمحتوى بالعربي أو الإنجليزي حسب اختيارك.",
    sample: { label: "مصري · تيليجرام", body: "ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد." },
  },
  teams: {
    h2: "لفرق التسويق جوه الشركات، وللوكالات.",
    inhouse: "فرق التسويق الداخلية", agencies: "الوكالات",
    inList: ["كل البراندات بتاعتك بتسجيل دخول واحد", "إنت اللي بتحدد مين يوافق، وإمتى", "إيراد كل بوست، واضح قدام الإدارة", "سجل بكل تعديل حصل ومين عمله"],
    agList: ["كل عميل ليه مساحة شغل خاصة بيه", "صلاحيات مراجعة موزّعة على فريقك", "تقارير ولوحات متابعة للعملاء بهوية وكالتك", "تصدير بيانات أي عميل في أي وقت"],
  },
  occasions: {
    h2: "رمضان والعيد والجمعة البيضاء، على الكالندر من بدري.",
    lede: "mrkd بيعرف مواسم السوق المصري: رمضان، والعيدين، ورأس السنة الهجرية، والجمعة البيضاء، وعيد الأم، وعيد الميلاد المجيد، وشم النسيم. قبل أي مناسبة بشهر بتظهر لك في الاستوديو، وبضغطة واحدة بيكتب لك مسودات حملة من 3 بوستات، تراجعها وتعتمدها زي أي بوست.",
    small: "السوق بتختاره من الإعدادات، ولحد ما تختاره mrkd بيمشي على البلد اللي سجّلت منه. التواريخ الهجرية مكتوب جنبها «متوقع»، لأن رؤية الهلال ممكن تقدّمها أو تأخّرها يوم.",
  },
  bio: {
    h2: "لينك بايو بيعدّ لك الزيارات.",
    lede: "إنستجرام وتيك توك مش بيسمحوا بلينك في البوست، فالزيارات بتضيع في النص. في الباقات المدفوعة، mrkd بيعمل لكل براند صفحة لينك بايو، وكل لينك عليها متتبَّع، فتعرف الزيارات جاية منين وتربطها بالمبيعات.",
  },
  review: {
    h2: "ابعت لعميلك لينك المراجعة على واتساب.",
    lede: "اللينك فيه البوستات اللي مستنية رأيه. يفتحه من غير ما يعمل حساب، ويقول «تمام كده» أو يطلب تعديلات، ويوصلك إشعار. رده مش بيعتمد ولا بيعدّل ولا بينشر أي بوست؛ الاعتماد بيفضل عند فريقك.",
  },
  start: {
    h2: "شوفه شغّال على براند كامل الأول.",
    lede: "البداية مجانية. حسابك بييجي معاه مساحة تجريبية: براند جاهز ببوستاته وموافقاته وأرقامه التجريبية.",
    checks: ["اتفرّج على البراند التجريبي قبل ما تجهّز براندك", "بيتعرّف على براندك من موقعك في حوالي 30 ثانية", "بيقيس كل بوست بالفلوس، مش باللايكات"],
    errs: { taken: "الإيميل ده متسجّل قبل كده. سجّل دخولك.", creds: "الإيميل أو كلمة السر مش صح.", input: "راجع البيانات: كلمة السر 8 حروف على الأقل.", many: "محاولات كتير. استنى كام دقيقة وجرّب تاني.", other: "حصلت مشكلة. جرّب تاني." },
    su: { h: "ابدأ مجانًا", sub: "جهّز مساحة شغلك في دقيقتين.", company: "اسم الشركة", email: "الإيميل", password: "كلمة السر", submit: "افتح حسابك",
      agree: ["لما تفتح حساب، تبقى موافق على ", "الشروط", " و", "سياسة الخصوصية", "."], have: "عندك حساب؟ ", login: "سجّل دخولك" },
    li: { h: "أهلًا بيك تاني", sub: "ادخل على مساحة شغلك.", email: "الإيميل", password: "كلمة السر", forgot: "نسيت كلمة السر؟", submit: "دخول",
      new: "أول مرة هنا؟ ", create: "افتح حساب" },
  },
  footer: { ...AR_FOOTER, tagline: "تسويق تقدر تقيسه.", all: "كل المستندات القانونية" },
  consent: { label: "إشعار الكوكيز", h: "الكوكيز.", body: " بنستخدم كوكي واحدة ضرورية بس عشان تفضل مسجّل دخول. مفيش كوكيز إعلانات، ولا تتبّع من طرف تالت، ولا أدوات تحليل.", link: "اقرا سياسة الخصوصية", ok: "تمام" },
  pricing: {
    h1: "ابدأ مجانًا. ورقّي باقتك لما تجيب تمنها.",
    lede: "سواء عندك براند واحد أو وكالة بعملائها، البرنامج واحد والحدود بتكبر معاك. مش هنطلب منك كارت عشان تبدأ، وهتلاقي في حسابك براند تجريبي جاهز تتفرّج عليه.",
    trustH2: "مفيش التزام. تقدر تلغي في أي وقت. وبياناتك ملكك.",
    trust1: "الباقات المدفوعة بتضيف تتبّع الكليكات على لينكاتك، ومعاه صفحة لينك البايو. غير كده، الباقات الأعلى بترفع الحدود بس.",
    trust2: "ابدأ مجانًا، ورقّي من الإعدادات جوه البرنامج لما الباقة تجيب تمنها.",
    rec: "ننصح بيها", start: "ابدأ مجانًا", startUp: "ابدأ مجانًا، ورقّي من جوه البرنامج",
    notOnSale: "الباقات المدفوعة لسه مش متاحة للشراء. كل الحسابات بتبدأ حاليًا على الباقة المجانية.",
    perMonth: "{p} في الشهر", annual: "أو {p} في الشهر لو دفعت سنوي", local: "الأسعار بالدولار، والضريبة بتتضاف لو مطبّقة",
    clicks: "تتبّع الكليكات على لينكاتك",
    brands: { one: "براند واحد", two: "براندين", few: "{n} براندات", other: "{n} براند", unlimited: "براندات بلا حدود" },
    gens: { one: "مسودة بوست واحدة بالذكاء الاصطناعي في الشهر", two: "2 مسودة بوست بالذكاء الاصطناعي في الشهر", few: "{n} مسودات بوست بالذكاء الاصطناعي في الشهر", other: "{n} مسودة بوست بالذكاء الاصطناعي في الشهر", unlimited: "مسودات بوستات بالذكاء الاصطناعي بلا حدود" },
    members: { one: "عضو واحد في الفريق", two: "عضوين في الفريق", few: "{n} أعضاء في الفريق", other: "{n} عضو في الفريق", unlimited: "أعضاء فريق بلا حدود" },
    channels: { one: "قناة واحدة", two: "قناتين", few: "{n} قنوات", other: "{n} قناة", unlimited: "قنوات بلا حدود" },
  },
};

export var COPY: Record<Locale, Copy> = { en: EN, ar: AR, eg: EG };

/**
 * Latin runs inside Arabic copy ("mrkd", "$410", plan and platform names) wrapped
 * in <bdi>, so a figure or a full stop never jumps sides in RTL
 * (docs/landing-ar.md, RTL notes). English copy passes through untouched.
 */
var LATIN_RUN = /(\u200e?\$?\d+(?:[.,]\d+)*|[A-Za-z][A-Za-z0-9-]*(?:\s+[A-Z][A-Za-z0-9-]*)*)/;
export var bd = (s: string, rtl: boolean): any => rtl ? s.split(LATIN_RUN).map((p, i) => i % 2 ? <bdi>{p}</bdi> : p) : s;

/** Links to the same page in the other language(s). No auto-redirect: the reader picks. */
export var LangSwitch = ({ locale = "en", page = "home", cls = "" }: { locale?: Locale; page?: MarketingPage; cls?: string }) => <>
  {SWITCH[locale].map((s) => <a class={cls + (s.region ? " mk-region" : "")} href={PATHS[s.to][page]} hreflang={HTML_LANG[s.to]} lang={HTML_LANG[s.to]}>{s.label}</a>)}
</>;

