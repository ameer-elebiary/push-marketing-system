# mrkd landing page: Arabic copy

Two full versions of the landing page and the pricing page headings.

- **EG**: Egyptian Arabic for Egypt. Business-friendly, not street slang.
- **MSA**: Modern Standard Arabic for Saudi Arabia, the UAE and the Gulf. Also safe as the pan-Arab fallback.

Source of truth: the code. Plans and limits come from `src/billing/plans.ts`, occasions from `src/brain/occasions.ts`, and page structure from the `Landing` and `Pricing` components in `src/ui/pages.tsx`. The order below follows the English page. Three sections are **not on the English page yet**: occasions, link-in-bio, and the client review link. They are marked **[new section]**. English copy for them is at the end of this file, so both pages can carry them.

Rules followed throughout:
- The brand name stays in Latin letters, lowercase: **mrkd**. See the RTL notes for how to place it.
- No invented numbers, customers or testimonials. The ledger and desk figures come from the English page and keep their **مثال** (example) badge.
- Instagram, TikTok, Facebook, X, Threads and WhatsApp are never described as auto-posting. The team posts them, and mrkd reminds them.
- "العائد" appears only inside "العائد على الاستثمار (ROI)". Revenue is always إيراد / إيرادات.
- Digits: Western (0-9) in both versions. See the notes at the end.
- MSA uses shadda only where it prevents a misreading (جرّب، متتبَّع، متوقَّع، مُراجِع).

---

## 0. Page `<title>` and meta description

Arabic comes first in every title. Browsers and search results take the direction from the first strong letter, so a title that opens with "mrkd" renders left to right and truncates on the wrong side.

### Landing page

| | EG | MSA |
|---|---|---|
| `<title>` | تسويق تقدر تقيسه بالفلوس \| mrkd | تسويق تُقاس نتائجه بالإيرادات \| mrkd |
| meta description | بوستاتك بتتكتب وتتعتمد وتتنشر، وتعرف كل بوست فيهم جاب كام. إيرادات، مش مجرد وصول. ابدأ مع mrkd مجانًا. | يكتب mrkd منشوراتك بأسلوب علامتك، ويتابعها حتى الاعتماد والنشر، ثم يضع أمامك ما حققه كل منشور من إيرادات. إيرادات، لا مجرد وصول. ابدأ مجانًا. |

### Pricing page

| | EG | MSA |
|---|---|---|
| `<title>` | الأسعار \| mrkd | الأسعار والباقات \| mrkd |
| meta description | ابدأ مجانًا. باقات من براند واحد لحد وكالة كاملة، والأسعار بالدولار الأمريكي. | ابدأ مجانًا. باقات تناسب علامة تجارية واحدة أو وكالة كاملة، والأسعار بالدولار الأمريكي. |

---

## 1. Top navigation

| English | EG | MSA |
|---|---|---|
| How it works | إزاي بيشتغل | كيف يعمل |
| Pricing | الأسعار | الأسعار |
| Log in | تسجيل الدخول | تسجيل الدخول |
| Start free | ابدأ مجانًا | ابدأ مجانًا |

---

## 2. Hero

The English headline is two lines, and the second line is grey. Keep that split.

### EG
- **Headline, line 1:** إيرادات،
- **Headline, line 2 (grey):** مش مجرد وصول.
- **Subline:** mrkd بيكتب بوستاتك، ويمشّيها لحد الموافقة والنشر، وفي الآخر يقولك كل بوست جاب كام.
- **Subline, shorter alternative:** مع mrkd، بوستاتك بتتكتب وتتعتمد وتتنشر، وتعرف كل بوست فيهم جاب كام.
- **Primary CTA:** ابدأ مجانًا
- **Secondary CTA:** شوف إزاي بيشتغل

A/B headline options:
- B: فلوس، / مش لايكات. (sharper and more consumer. It suits owners of a café or shop.)
- C: مبيعات، / مش ريتش. (uses "ريتش", the word Egyptian marketers actually say. Only for a marketer audience.)

### MSA
- **Headline, line 1:** إيرادات،
- **Headline, line 2 (grey):** لا مجرد وصول.
- **Subline:** يكتب mrkd منشوراتك بأسلوب علامتك، ويتابعها حتى الاعتماد والنشر، ثم يضع أمامك ما حققه كل منشور من إيرادات.
- **Primary CTA:** ابدأ مجانًا
- **Secondary CTA:** تعرّف على طريقة العمل

A/B headline options:
- B: الإيرادات، / لا الانتشار.
- C: نقيس المبيعات، / لا المشاهدات.

Alternative primary CTA for both versions: **جرّب مجانًا**. It works better if the test shows people hesitate to "start".

---

## 3. Proof section and the example ledger

### EG
- **H2:** كل بوست، وجنبه جاب كام.
- **Lede:** المصروف والإيراد بتسجّلهم إنت لكل بوست، والكليكات جاية من لينكاتك المتتبَّعة، والتفاعل من المنصة نفسها. مفيش أرقام تقديرية ولا تخمين، فالرقم اللي بتعرضه على مديرك أو عميلك هو الرقم الحقيقي.

### MSA
- **H2:** كل منشور، ومعه ما حققه.
- **Lede:** تسجل الإنفاق والإيرادات لكل منشور، وتأتي النقرات من روابطك المتتبَّعة، والتفاعل من المنصة نفسها. لا تقديرات ولا نماذج افتراضية، فالرقم الذي تعرضه على إدارتك أو عميلك هو الرقم الفعلي.

### Ledger card (example, labelled)

| Element | English | EG | MSA |
|---|---|---|---|
| Card title | An example week | مثال: أسبوع بوستات | مثال: أسبوع من المنشورات |
| Badge | Example | مثال | مثال |
| Footer label | Earned on $150 of spend | اللي دخل على مصروف ‎$150 | الإيرادات مقابل إنفاق ‎$150 |
| Footer figure | $410 | ‎$410 | ‎$410 |
| aria-label | Example: a week of posts and what each earned, $410 on $150 of spend | مثال: أسبوع بوستات وكل بوست جاب كام، ‎$410 على مصروف ‎$150 | مثال: أسبوع من المنشورات وما حققه كل منها، ‎$410 مقابل إنفاق ‎$150 |

Row status notes. The format is `[step], [note]`:

| English | EG | MSA |
|---|---|---|
| Live, spent $40 | اتنشر، اتصرف عليه ‎$40 | تم النشر، إنفاق ‎$40 |
| Scheduled | مجدول | مجدول |

The sample post lines come from the invented brand Nimbus Coffee. They are written fresh in each register, not translated. The MSA rows use a Saudi voice on purpose, because the Gulf page should show a Gulf voice; the card's «مثال» badge already marks them as samples, so no extra dialect label is needed.

| English row | EG | MSA page (Saudi flavour) |
|---|---|---|
| Weekend plans? Start them here. New single-origin just dropped. | ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد. | وش خطتك للويكند؟ ابدأها من عندنا. وصلنا بن مختص جديد من مزرعة واحدة. |
| Your laptop, our Wi-Fi and a flat white. | هات اللابتوب، والواي فاي علينا، والفلات وايت جاهز. | جيب لابتوبك، والواي فاي علينا، والفلات وايت جاهز. |
| We roast Monday, it's on your desk Wednesday. | بنحمّص الاتنين، ويوصلك على مكتبك الأربع. | نحمّص يوم الاثنين، ويوصل لمكتبك يوم الأربعاء. |
| POV: the cafe that lets you stay all day. | الكافيه اللي محدش هيقولك فيه «يلا بقى». | الكوفي اللي تقعد فيه طول اليوم وما أحد يستعجلك. |

---

## 4. Four steps (id="how")

### EG
- **H2:** أربع خطوات. لكل بوست، كل مرة.
- **Lede:** في أي شاشة، هتعرف كل بوست وصل لفين ومستني مين. مفيش حاجة بتقع من إيدك، ومفيش بوست بيتنشر من غير موافقة.

| Step | Description |
|---|---|
| **مسودة** | مكتوبة بنفس أسلوب البراند بتاعك، من موقعك أو من ملاحظاتك. |
| **في المراجعة** | مفيش حاجة بتطلع قبل ما الشخص المسؤول يوافق عليها. |
| **مجدول** | بينزل في ميعاده على المنصات اللي mrkd بينشر عليها بنفسه. أما المنصات التانية، زي إنستجرام وتيك توك وفيسبوك، فبيوصلك تنبيه في الميعاد والبوست جاهز تنسخه وتنزّله. |
| **اتنشر** | بيتقاس بالفلوس، بوست ورا بوست، ولينك البايو كمان. |

### MSA
- **H2:** أربع مراحل. لكل منشور، في كل مرة.
- **Lede:** في كل شاشة، ترى أين وصل كل منشور وبانتظار مَن. لا شيء يفوتك، ولا يُنشر شيء دون اعتماد.

| Step | Description |
|---|---|
| **مسودة** | تُكتب بأسلوب علامتك التجارية، انطلاقًا من موقعك الإلكتروني أو ملاحظاتك. |
| **قيد المراجعة** | لا يُنشر شيء قبل أن يعتمده الشخص المخول. |
| **مجدول** | يُنشر في موعده على المنصات التي ينشر عليها mrkd مباشرة. أما المنصات الأخرى، مثل إنستغرام وتيك توك وفيسبوك، فيصلك تذكير في الموعد والمنشور جاهز للنسخ واللصق. |
| **تم النشر** | يُقاس بالإيرادات، منشورًا تلو الآخر، بما في ذلك رابط البايو. |

---

## 5. The Studio desk

### EG
- **H2:** أول حاجة فريقك بيشوفها الصبح.
- **Lede:** أول ما تفتح، تلاقي اللي مستنيك، وتشوف البوستات جابت كام. وبتسجيل دخول واحد تدير كل البراندات اللي معاك.

### MSA
- **H2:** أول ما يراه فريقك كل صباح.
- **Lede:** تفتح الشاشة على ما ينتظر قرارك، وعلى ما حققته المنشورات من إيرادات. وبتسجيل دخول واحد تدير كل العلامات التجارية التي تتولاها.

### The screen mockup

**Keep the mockup's rail, cards and figures in English.** The real app interface is English, per the language policy. An Arabic mockup would show an interface that does not exist, which breaks "never pretend". Translate only the badge and the accessible label:

| Element | English | EG | MSA |
|---|---|---|---|
| Badge | An example morning | مثال: صباح عادي | مثال: صباح يوم عمل |
| aria-label | Example of the Studio screen: 2 posts need you, posts earned $1,030 in 30 days | مثال لشاشة الاستوديو: بوستين مستنيينك، والبوستات جابت ‎$1,030 في 30 يوم | مثال لشاشة الاستوديو: منشوران بانتظارك، وحققت المنشورات ‎$1,030 خلال 30 يومًا |

If the interface is ever localised, these are the mockup strings:

| English | EG | MSA |
|---|---|---|
| 2 posts need you. | بوستين مستنيينك. | منشوران بانتظارك. |
| Posts earned $1,030 in 30 days. | البوستات جابت ‎$1,030 في 30 يوم. | حققت المنشورات ‎$1,030 خلال 30 يومًا. |
| Needs you | مستنيك | بانتظارك |
| What earned | الأكتر إيرادًا | الأعلى إيرادًا |
| 13 min waiting / 1h waiting | مستني من 13 دقيقة / من ساعة | بانتظارك منذ 13 دقيقة / منذ ساعة |

---

## 6. Writes in your customers' language

### EG
- **H2:** بيكتب بلغة عملائك.
- **Lede:** بتختار اللغة مرة واحدة لكل براند: إنجليزي أو عربي، بالمصري أو السعودي أو الفصحى، أو الاتنين مع بعض. والبوست العربي بيتكتب عربي من الأول، مش مترجم. ولغات تانية جاية مع الوقت.
- **Sample card label:** مصري · تيليجرام
- **Sample post:** ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد.

### MSA
- **H2:** يكتب بلغة عملائك.
- **Lede:** تحدد اللغة مرة واحدة لكل علامة تجارية: الإنجليزية أو العربية، باللهجة المصرية أو السعودية أو بالفصحى، أو باللغتين معًا. والمحتوى العربي يُكتب بالعربية من الأساس، لا ترجمةً. ولغات أخرى في الطريق.
- **Sample card label:** سعودي · تيليجرام
- **Sample post:** وش خطتك للويكند؟ ابدأها من عندنا. وصلنا بن مختص جديد من مزرعة واحدة.

Optional honesty line for both versions, under the lede. It stops Arabic visitors from expecting an Arabic interface:
- EG: واجهة البرنامج بالإنجليزي، والمحتوى بالعربي أو الإنجليزي حسب اختيارك.
- MSA: واجهة المنصة بالإنجليزية، والمحتوى بالعربية أو الإنجليزية حسب اختيارك.

---

## 7. Built for in-house teams and agencies

### EG
- **H2:** لفرق التسويق جوه الشركات، وللوكالات.

| فرق التسويق الداخلية | الوكالات |
|---|---|
| كل البراندات بتاعتك بتسجيل دخول واحد | كل عميل ليه مساحة شغل خاصة بيه |
| إنت اللي بتحدد مين يوافق، وإمتى | صلاحيات مراجعة موزّعة على فريقك |
| إيراد كل بوست، واضح قدام الإدارة | تقارير ولوحات متابعة للعملاء بهوية وكالتك |
| سجل بكل تعديل حصل ومين عمله | تصدير بيانات أي عميل في أي وقت |

### MSA
- **H2:** مصمم لفرق التسويق الداخلية وللوكالات.

| فرق التسويق الداخلية | الوكالات |
|---|---|
| جميع علاماتك التجارية بتسجيل دخول واحد | لكل عميل مساحة عمل مستقلة لعلامته |
| أنت تحدد مَن يعتمد، ومتى | أدوار مراجعة موزعة على فريقك |
| إيرادات كل منشور، واضحة أمام الإدارة | تقارير ولوحات متابعة للعملاء بهوية وكالتك |
| سجل تدقيق لكل تعديل | تصدير بيانات أي عميل متى احتجت |

---

## 8. Occasions [new section]

The facts come from `src/brain/occasions.ts`. The market is the one picked in Settings (Egypt, Saudi Arabia, UAE, Qatar, Kuwait/Bahrain/Oman, Global). Until one is picked, it follows where the account signed up and its currency. Studio shows an occasion 30 days ahead (`OCCASION_LOOKAHEAD_DAYS`), so the copy says "a month". The lists differ by market, so the two versions name different occasions. Neither version claims every Gulf national day: only the Saudi, UAE and Qatar days are in the code.

### EG
- **H2:** رمضان والعيد والجمعة البيضاء، على الكالندر من بدري.
- **Lede:** mrkd بيعرف مواسم السوق المصري: رمضان، والعيدين، ورأس السنة الهجرية، والجمعة البيضاء، وعيد الأم، وعيد الميلاد المجيد، وشم النسيم. قبل أي مناسبة بشهر بتظهر لك في الاستوديو، وبضغطة واحدة بيكتب لك مسودات حملة من 3 بوستات، تراجعها وتعتمدها زي أي بوست.
- **Small print:** السوق بتختاره من الإعدادات، ولحد ما تختاره mrkd بيمشي على البلد اللي سجّلت منه. التواريخ الهجرية مكتوب جنبها «متوقع»، لأن رؤية الهلال ممكن تقدّمها أو تأخّرها يوم.

### MSA
- **H2:** مواسمك على التقويم قبل أن تحل.
- **Lede:** يعرف mrkd مواسم سوقك، حسب السوق الذي تختاره في الإعدادات: رمضان، والعيدان، ورأس السنة الهجرية، والجمعة البيضاء، ويوم التأسيس واليوم الوطني السعودي، واليوم الوطني الإماراتي والقطري. تظهر المناسبة في الاستوديو قبل موعدها بشهر، وبنقرة واحدة تُكتب لك مسودات حملة من 3 منشورات، تمر بالمراجعة والاعتماد كأي منشور.
- **Small print:** إلى أن تختار سوقك، يعتمد mrkd على البلد الذي أنشأت منه حسابك. التواريخ الهجرية محسوبة وفق تقويم أم القرى وموسومة بـ«متوقَّع»، إذ قد تقدمها رؤية الهلال أو تؤخرها يومًا.

Labels:
- **Expected**: EG «متوقع»، MSA «متوقَّع».
- **Occasion names**: EG رمضان، عيد الفطر، عيد الأضحى، رأس السنة الهجرية، الجمعة البيضاء، عيد الأم، عيد الميلاد المجيد، شم النسيم. MSA adds يوم التأسيس، اليوم الوطني السعودي، اليوم الوطني الإماراتي (عيد الاتحاد)، اليوم الوطني القطري. Sham el-Nessim and Coptic Christmas are Egypt only.

---

## 9. Link-in-bio [new section]

The bio page lists tracked links only, and click tracking is on paid plans only (`settings.ts` returns 402 on Free). On Free the page would stay empty, so both versions say "paid plans".

### EG
- **H2:** لينك بايو بيعدّ لك الزيارات.
- **Lede:** إنستجرام وتيك توك مش بيسمحوا بلينك في البوست، فالزيارات بتضيع في النص. في الباقات المدفوعة، mrkd بيعمل لكل براند صفحة لينك بايو، وكل لينك عليها متتبَّع، فتعرف الزيارات جاية منين وتربطها بالمبيعات.

### MSA
- **H2:** رابط بايو يُحصي زياراتك.
- **Lede:** لا يتيح إنستغرام وتيك توك وضع روابط داخل المنشورات، فتضيع الزيارات بين المنصة والمتجر. في الباقات المدفوعة، يُنشئ mrkd لكل علامة تجارية صفحة رابط بايو، وكل رابط فيها متتبَّع، فتعرف مصدر كل زيارة وتربطها بالمبيعات.

---

## 10. Client review link via WhatsApp [new section]

The facts come from `PRODUCT.md` and `client-review.tsx`. The review happens on a web page; WhatsApp only carries the link. The client needs no account. The client's answer only notifies the team. It never approves, changes or publishes a post.

### EG
- **H2:** ابعت لعميلك لينك المراجعة على واتساب.
- **Lede:** اللينك فيه البوستات اللي مستنية رأيه. يفتحه من غير ما يعمل حساب، ويقول «تمام كده» أو يطلب تعديلات، ويوصلك إشعار. رده مش بيعتمد ولا بيعدّل ولا بينشر أي بوست؛ الاعتماد بيفضل عند فريقك.

### MSA
- **H2:** أرسل لعميلك رابط المراجعة عبر واتساب.
- **Lede:** يضم الرابط المنشورات التي تنتظر رأيه. يفتحه دون إنشاء حساب، فيرد بـ«لا ملاحظات» أو يطلب تعديلات، ويصلك إشعار. رده لا يعتمد أي منشور ولا يعدله ولا ينشره؛ يبقى الاعتماد بيد فريقك.

If these pages are ever localised, the button labels are:

| English | EG | MSA |
|---|---|---|
| Looks good | تمام كده | لا ملاحظات |
| Ask for changes | فيه تعديلات | طلب تعديلات |
| Your answer: Looks good | ردّك: تمام كده | ردك: لا ملاحظات |
| Asked for changes | اتطلبت تعديلات | طُلبت تعديلات |

The WhatsApp share text that prefills the message (`pages.tsx`, the `crWa` button and its siblings) is English today, so an Arabic user's client receives English. Localise it with the brand language later; out of scope here.

---

## 11. Pricing page

### EG
- **H1:** ابدأ مجانًا. ورقّي باقتك لما تجيب تمنها.
- **Lede:** سواء عندك براند واحد أو وكالة بعملائها، البرنامج واحد والحدود بتكبر معاك. مش هنطلب منك كارت عشان تبدأ، وهتلاقي في حسابك براند تجريبي جاهز تتفرّج عليه.
- **Trust H2:** مفيش التزام. تقدر تلغي في أي وقت. وبياناتك ملكك.
- **Trust line 1:** الباقات المدفوعة بتضيف تتبّع الكليكات على لينكاتك، ومعاه صفحة لينك البايو. غير كده، الباقات الأعلى بترفع الحدود بس.
- **Trust line 2:** ابدأ مجانًا، ورقّي من الإعدادات جوه البرنامج لما الباقة تجيب تمنها.

### MSA
- **H1:** ابدأ مجانًا، وانتقل إلى باقة مدفوعة حين تُثبت المنصة جدواها.
- **Lede:** سواء كنت تدير علامة واحدة أو وكالة بعملائها، فالمنصة واحدة، وتتسع حدودها مع توسع أعمالك. التسجيل لا يتطلب بطاقة دفع، وفي كل حساب علامة تجريبية جاهزة للاستكشاف.
- **Trust H2:** بلا التزام. يمكنك الإلغاء متى شئت. بياناتك ملكك.
- **Trust line 1:** تضيف الباقات المدفوعة تتبع النقرات على روابطك، ومعه صفحة رابط البايو. وفيما عدا ذلك، ترفع الباقات الأعلى الحدود فقط.
- **Trust line 2:** ابدأ مجانًا، وانتقل إلى باقة أعلى من الإعدادات داخل المنصة متى أثبتت جدواها.

Trust line 1 names the link-in-bio page, which the English line does not. Either add it to the English line too ("Paid plans add click tracking on your links, and with it the link-in-bio page.") or drop the extra clause here.

### Plan card strings

Four plans, from `src/billing/plans.ts`: Free, Starter, Pro, Agency. Plan names stay in Latin because they match the app and the invoices. Where a sentence needs an Arabic word for Free, use المجانية. Recommended goes on Starter only.

| English | EG | MSA |
|---|---|---|
| $0 | ‎$0 | ‎$0 |
| $29/mo | ‎$29 في الشهر | ‎$29 شهريًا |
| $79/mo | ‎$79 في الشهر | ‎$79 شهريًا |
| $179/mo | ‎$179 في الشهر | ‎$179 شهريًا |
| or $24/mo billed yearly | أو ‎$24 في الشهر لو دفعت سنوي | أو ‎$24 شهريًا عند الدفع السنوي |
| or $66/mo billed yearly | أو ‎$66 في الشهر لو دفعت سنوي | أو ‎$66 شهريًا عند الدفع السنوي |
| or $149/mo billed yearly | أو ‎$149 في الشهر لو دفعت سنوي | أو ‎$149 شهريًا عند الدفع السنوي |
| (Starter) about SAR 109 or AED 107, plus VAT where it applies | حوالي 109 ر.س أو 107 د.إ، والضريبة بتتضاف لو مطبّقة | نحو 109 ر.س أو 107 د.إ، تُضاف إليها ضريبة القيمة المضافة حيث تنطبق |
| (Pro) about SAR 296 or AED 290, plus VAT … | حوالي 296 ر.س أو 290 د.إ، والضريبة بتتضاف لو مطبّقة | نحو 296 ر.س أو 290 د.إ، تُضاف إليها ضريبة القيمة المضافة حيث تنطبق |
| (Agency) about SAR 671 or AED 657, plus VAT … | حوالي 671 ر.س أو 657 د.إ، والضريبة بتتضاف لو مطبّقة | نحو 671 ر.س أو 657 د.إ، تُضاف إليها ضريبة القيمة المضافة حيث تنطبق |
| 1 brand | براند واحد | علامة تجارية واحدة |
| 2 brands | براندين | علامتان تجاريتان |
| 5 brands | 5 براندات | 5 علامات تجارية |
| 15 brands | 15 براند | 15 علامة تجارية |
| 30 AI-drafted posts a month | 30 مسودة بوست بالذكاء الاصطناعي في الشهر | 30 مسودة منشور بالذكاء الاصطناعي شهريًا |
| 300 … | 300 مسودة بوست … | 300 مسودة منشور … |
| 1,200 … | 1,200 مسودة بوست … | 1,200 مسودة منشور … |
| 2,250 … | 2,250 مسودة بوست … | 2,250 مسودة منشور … |
| 1 team member | عضو واحد في الفريق | عضو واحد في الفريق |
| 3 / 10 team members | 3 / 10 أعضاء في الفريق | 3 / 10 أعضاء في الفريق |
| Unlimited team members | أعضاء فريق بلا حدود | عدد غير محدود من أعضاء الفريق |
| 2 channels | قناتين | قناتان |
| Unlimited channels | قنوات بلا حدود | قنوات غير محدودة |
| Click tracking on your links (paid plans only) | تتبّع الكليكات على لينكاتك | تتبع النقرات على روابطك |
| Recommended | ننصح بيها | موصى بها |
| Start free | ابدأ مجانًا | ابدأ مجانًا |
| Start free, upgrade in-app | ابدأ مجانًا، ورقّي من جوه البرنامج | ابدأ مجانًا، وانتقل إلى باقة أعلى من داخل المنصة |
| Paid plans are not on sale yet. Everyone starts on Free today. | الباقات المدفوعة لسه مش متاحة للشراء. كل الحسابات بتبدأ حاليًا على باقة Free المجانية. | الباقات المدفوعة غير متاحة للشراء بعد. تبدأ جميع الحسابات حاليًا بباقة Free المجانية. |
| Couldn't load plans. Start free and pick a plan in-app. | معرفناش نحمّل الباقات. ابدأ مجانًا واختار باقتك من جوه البرنامج. | تعذر تحميل الباقات. ابدأ مجانًا واختر باقتك من داخل المنصة. |
| Enable JavaScript to see live plans, or start free at the signup page. | فعّل JavaScript عشان تشوف الباقات، أو ابدأ مجانًا من صفحة التسجيل. | فعّل JavaScript لعرض الباقات، أو ابدأ مجانًا من صفحة التسجيل. |

When billing is off, the page shows the "not on sale yet" line and every card's button reads "Start free", as the English page does.

Arabic noun forms change with the number: 1 is singular, 2 is dual, 3 to 10 take the plural, and 11 and up take the singular. The code in `pages.tsx` uses English `n === 1 ? '' : 's'` logic, so it cannot build these strings. Use a fixed string for each real limit (1, 2, 3, 5, 10, 15, 30, 300, 1,200, 2,250), as in the table above.

The prices and the SAR/AED figures must come from the plan data, per locale, not be hard-coded from this table. The local figures are `Math.round(price × PEG)` with `PEGS` in `plans.ts`, so they change if a price or a peg changes. With ر.س / د.إ after the figure, the numbers need no noun agreement.

---

## 12. Final signup section (id="start")

### EG
- **H2:** شوفه شغّال على براند كامل الأول.
- **Lede:** البداية مجانية. حسابك بييجي معاه مساحة تجريبية: براند جاهز ببوستاته وموافقاته وأرقامه التجريبية.
- **Checks:**
  - اتفرّج على البراند التجريبي قبل ما تجهّز براندك
  - بيتعرّف على براندك من موقعك في حوالي 30 ثانية
  - بيقيس كل بوست بالفلوس، مش باللايكات

### MSA
- **H2:** جرّبه أولًا على علامة تجارية جاهزة.
- **Lede:** البدء مجاني، ويضم حسابك مساحة عمل تجريبية: علامة تجارية جاهزة بمنشوراتها واعتماداتها وأرقامها التجريبية.
- **Checks:**
  - استكشف العلامة التجريبية قبل إعداد علامتك
  - يتعرف على علامتك من موقعك الإلكتروني في نحو 30 ثانية
  - يقيس كل منشور بإيراداته، لا بالإعجابات

### Signup and login box

| English | EG | MSA |
|---|---|---|
| Start free | ابدأ مجانًا | ابدأ مجانًا |
| Set up your workspace in two minutes. | جهّز مساحة شغلك في دقيقتين. | جهز مساحة عملك في دقيقتين. |
| Company name | اسم الشركة | اسم الشركة |
| Email | الإيميل | البريد الإلكتروني |
| Password | كلمة السر | كلمة المرور |
| Create account | افتح حسابك | إنشاء حساب |
| By creating an account you agree to the Terms and Privacy Policy. | لما تفتح حساب، تبقى موافق على الشروط وسياسة الخصوصية. | بإنشاء حسابك، توافق على الشروط وسياسة الخصوصية. |
| Already have an account? Log in | عندك حساب؟ سجّل دخولك | لديك حساب؟ سجل الدخول |
| Welcome back | أهلًا بيك تاني | مرحبًا بعودتك |
| Log in to your workspace. | ادخل على مساحة شغلك. | سجل الدخول إلى مساحة عملك. |
| Forgot your password? | نسيت كلمة السر؟ | نسيت كلمة المرور؟ |
| Log in | دخول | تسجيل الدخول |
| New here? Create an account | أول مرة هنا؟ افتح حساب | جديد هنا؟ أنشئ حسابًا |

---

## 13. Footer

Legal lines use MSA on both pages. Egyptian dialect in legal text reads as unserious.

| English | EG | MSA |
|---|---|---|
| Marketing you can measure. (tagline) | تسويق تقدر تقيسه. | تسويق تُقاس نتائجه. |
| From brief to revenue. (if used) | من البريف للإيراد. | من الفكرة إلى الإيراد. |
| Product | المنتج | المنتج |
| Pricing | الأسعار | الأسعار |
| Start free | ابدأ مجانًا | ابدأ مجانًا |
| Log in | تسجيل الدخول | تسجيل الدخول |
| Legal | الشؤون القانونية | الشؤون القانونية |
| Terms of Service | شروط الخدمة | شروط الخدمة |
| Privacy Policy | سياسة الخصوصية | سياسة الخصوصية |
| Data Processing Addendum | ملحق معالجة البيانات | ملحق معالجة البيانات |
| All legal documents | كل المستندات القانونية | جميع المستندات القانونية |
| Contact | تواصل معنا | تواصل معنا |
| © [COMPANY LEGAL NAME]. All rights reserved. | `© <bdi>[COMPANY LEGAL NAME]</bdi>. جميع الحقوق محفوظة.` | `© <bdi>[COMPANY LEGAL NAME]</bdi>. جميع الحقوق محفوظة.` |
| Operated from [JURISDICTION]. | `يُدار من <bdi>[JURISDICTION]</bdi>.` | `يُدار من <bdi>[JURISDICTION]</bdi>.` |
| Designed, built & marketed by [logo] · Design · Digital · Marketing | تصميم وتطوير وتسويق [logo] · تصميم · حلول رقمية · تسويق | تصميم وتطوير وتسويق [logo] · تصميم · حلول رقمية · تسويق |

The `<bdi>` wrap stops the full stop after a Latin legal name from jumping sides in RTL. The English footer still shows these placeholders (`legal.tsx`), so neither page ships until they are filled.

About the credit line: in Arabic the service list repeats the verbs, so it sounds like an echo. **Recommendation:** keep the credit line in English on both Arabic pages. It is a brand signature, like the PUSH Holding logo. Use the Arabic only if every English string must go.

Cookie banner, in case the Arabic page shows it:
- EG: **الكوكيز.** بنستخدم كوكي واحدة ضرورية بس عشان تفضل مسجّل دخول. مفيش كوكيز إعلانات، ولا تتبّع من طرف تالت، ولا أدوات تحليل.
- MSA: **ملفات تعريف الارتباط.** نستخدم ملفًا واحدًا ضروريًا فقط للحفاظ على تسجيل دخولك. لا نستخدم ملفات إعلانية، ولا تتبعًا من أطراف خارجية، ولا أدوات تحليل.

---

## 14. WhatsApp share blurbs

First-party share text: written in mrkd's own voice, for the team or the brand to post. None of them pose as an independent user. Each fits in one WhatsApp preview.

### EG
1. mrkd بيكتب بوستات البراند، ويعدّيها على الموافقة، ويوريك كل بوست جاب كام، مش بس كام لايك. البداية مجانية: mrkd.pushholding.com
2. لو بتدير سوشيال لبراند أو لعملاء: mrkd بيكتب البوستات، يعدّيها على الموافقة، ويقيسها بالإيراد. جرّبه: mrkd.pushholding.com
3. رمضان جاي. mrkd بيحط المواسم على الكالندر وبيجهّز لك مسودات حملة بضغطة. ابدأ مجانًا: mrkd.pushholding.com

### MSA
1. يكتب mrkd منشورات علامتك التجارية، ويمررها للاعتماد، ويُظهر لك إيرادات كل منشور. البدء مجاني: mrkd.pushholding.com
2. لفرق التسويق والوكالات: أداة واحدة من كتابة المنشور حتى قياس إيراداته. جرّب mrkd مجانًا: mrkd.pushholding.com
3. مواسمك على التقويم قبل أن تحل، من رمضان إلى الجمعة البيضاء، مع مسودات حملة جاهزة للمراجعة. ابدأ مجانًا مع mrkd: mrkd.pushholding.com

EG blurb 3 depends on the season. Use it in the weeks before Ramadan, and swap "رمضان جاي" for "العيد جاي" or "الجمعة البيضاء جاية" as needed. MSA blurb 3 works all year.

Optional hashtags, if a blurb is posted to social media rather than WhatsApp: #تسويق_رقمي #التسويق_بالمحتوى #mrkd #DigitalMarketing #MarketingROI

---

## 15. Glossary (English → Arabic)

Use these terms in the Arabic help pages, emails and generated copy. Buttons and labels in the app stay English, per the language policy.

| English | EG | MSA | Note |
|---|---|---|---|
| mrkd | mrkd | mrkd | Latin letters, lowercase, wrapped in `<bdi>`. Never transliterate it. Never first in a `<title>`. |
| post | بوست | منشور | |
| brand | براند | علامة تجارية (short form: علامة) | |
| brief | البريف | الفكرة (tagline) / البريف (help pages) | Not «الموجز»: it sounds like a newspaper. |
| Draft | مسودة | مسودة | |
| In review | في المراجعة | قيد المراجعة | |
| Scheduled | مجدول | مجدول | |
| Live | اتنشر | تم النشر | Not "منشور": in MSA that word already means "post". |
| approve / approval | يوافق / موافقة | يعتمد / اعتماد | |
| approver (role) | المسؤول عن الموافقة | المُعتمِد | |
| editor (role) | المحرر | المحرر | |
| viewer (role) | مشاهد | مُطّلع | |
| reviewer | مراجع | مُراجِع | |
| Studio | الاستوديو | الاستوديو | Product name for the screen. |
| Review queue | قايمة المراجعة | قائمة المراجعة | |
| Calendar | الكالندر | التقويم | One word per version. |
| workspace | مساحة شغل | مساحة عمل | |
| account | حساب | حساب | A billing unit. Not used for "one login". |
| one login | تسجيل دخول واحد | تسجيل دخول واحد | Not «حساب واحد». |
| Brand brain | ذاكرة البراند | ذاكرة العلامة | "عقل" sounds odd in Arabic. |
| tracked link | لينك متتبَّع | رابط متتبَّع | |
| link-in-bio / bio link | لينك البايو | رابط البايو | |
| click | كليك | نقرة | |
| spend | مصروف / اتصرف | إنفاق | |
| revenue | إيراد / إيرادات | إيرادات | Never «العائد» alone. |
| earned (verb) | جاب | حقق | |
| ROI | العائد على الاستثمار (ROI) | العائد على الاستثمار (ROI) | The only place «العائد» appears. |
| reach | وصول (ريتش in marketer-only variants) | وصول | |
| channel | قناة | قناة | |
| connector | ربط / ربط المنصة | أداة ربط | |
| "I posted it" | «نزّلته» | «تم النشر يدويًا» | |
| reminder | تنبيه | تذكير | |
| occasion | مناسبة / موسم | مناسبة | |
| occasions lead time | بشهر | بشهر | Tracks `OCCASION_LOOKAHEAD_DAYS` (30). |
| expected (date) | متوقع | متوقَّع | |
| White Friday | الجمعة البيضاء | الجمعة البيضاء | |
| client review link | لينك مراجعة العميل | رابط مراجعة العميل | |
| Looks good | تمام كده | لا ملاحظات | Must not suggest approval. |
| Ask for changes | فيه تعديلات | طلب تعديلات | |
| audit trail | سجل التعديلات | سجل التدقيق | |
| sample brand / workspace | براند تجريبي / مساحة تجريبية | علامة تجريبية / مساحة عمل تجريبية | |
| plan | باقة | باقة | |
| upgrade | رقّي | الانتقال إلى باقة أعلى | Avoid the bare imperative «رقِّ» in MSA. |
| Recommended | ننصح بيها | موصى بها | Never "الأكثر طلبًا". There is no sales data to back that. |
| AI-drafted | مسودة بالذكاء الاصطناعي | مسودة بالذكاء الاصطناعي | |
| white-labelled | بهوية وكالتك | بهوية وكالتك | |
| weekly digest | الملخص الأسبوعي | الملخص الأسبوعي | |
| currency (local) | ر.س / د.إ after the figure | ر.س / د.إ after the figure | USD stays ‎$ + figure with LRM, `<bdi>` in markup. |
| digits | Western 0-9, Latin comma 1,030 | same | |
| reel / reels | ريل / ريلز | ريل / ريلز | No tanween on the loanword: write «أو ريل», not «ريلًا». |
| carousel | كاروسيل | كاروسيل | The format. «شرائح» means the slides inside it, not the carousel. |
| slides | شرايح | شرائح | |
| Ask mrkd | «اسأل mrkd» | «اسأل mrkd» | In guillemets when named. The button in the app stays English (Ask mrkd). |
| brand kit | هوية البراند | هوية العلامة | |

---

## 16. English phrases that don't translate well, and how I handled them

| English | Problem | What I did |
|---|---|---|
| Revenue, not reach. | The English works through alliteration (R/R), and Arabic has no equivalent. "وصول" alone sounds like logistics. | Used "مجرد": «مش مجرد وصول» / «لا مجرد وصول». The point becomes "reach is not enough", not "reach is bad". The EG and MSA A/B options give sharper alternatives. |
| Live (step name) | In MSA, "منشور" means both "post" and "published". | MSA uses «تم النشر» and EG uses «اتنشر». |
| Earned on $150 of spend | «العائد» reads as ROI, but $410 is revenue. | EG «اللي دخل على مصروف ‎$150», MSA «الإيرادات مقابل إنفاق ‎$150». |
| Looks good (client button) | A literal «يبدو جيدًا» is a calque. «موافق» suggests approval, and the product says the client's answer never approves anything. | MSA uses «لا ملاحظات» (no notes). It is honest and natural in Gulf business. EG uses «تمام كده». |
| See it with a real brand first. | The sample brand is invented, so «حقيقي» (real) would pretend. "See it work" is a calque in MSA. | EG «شوفه شغّال على براند كامل». MSA «جرّبه أولًا على علامة تجارية جاهزة». |
| brand voice / in your brand's voice | «صوت البراند» is a calque. | Used «بأسلوب البراند» / «بأسلوب علامتك التجارية». |
| Your boss | Too casual for Gulf B2B. | EG keeps «مديرك». MSA uses «إدارتك» (your management). |
| Nothing is modelled | "Modelled" has no clean Arabic word. | EG says «مفيش أرقام تقديرية ولا تخمين». MSA says «لا تقديرات ولا نماذج افتراضية». |
| Upgrade when it pays for itself | A literal MSA version («حين تغطي تكلفتها») sounded translated in QA. | EG uses the native idiom «لما تجيب تمنها». MSA uses «حين تُثبت المنصة جدواها», naming the product so "it" cannot point at the paid plan. |
| From brief to revenue | "Brief" has no neat MSA word, and «الموجز» sounds like a newspaper. | EG keeps «البريف», which the industry uses. MSA uses «من الفكرة إلى الإيراد». The meaning shifts slightly, from "brief" to "idea". |
| Your team's desk, every morning. | «مكتب» reads as a physical desk, and «مكتب فريقك» is a calque in MSA too. | Both rewritten from the idea: EG «أول حاجة فريقك بيشوفها الصبح», MSA «أول ما يراه فريقك كل صباح». |
| One login | «حساب واحد» means one billing account. | Both use «تسجيل دخول واحد». |
| POV: the cafe that lets you stay all day. | "POV:" is an English meme format and sounds odd in Arabic. | Rewritten as a local joke in each dialect. |
| Credit line (Designed, built & marketed by …) | The Arabic sounds like an echo next to the services list. | Recommend keeping it in English as a brand signature. The Arabic is supplied if needed. |
| Existing Arabic sample in `pages.tsx` («خطط الويك إند؟ ابدأها من عندنا…») | «خطط الويك إند؟» is a word-for-word calque. | Suggested «ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد.» Not edited in the source, as instructed. |

Market facts that shaped the copy:
- The market comes from Settings, and until it is set, from where the account signed up and its currency. Kuwait, Bahrain and Oman share one market option.
- Egypt has no national day in `occasions.ts`. The EG occasions copy lists Egyptian dates (Mother's Day, Coptic Christmas, Sham el-Nessim) and does not name Umm al-Qura. The MSA copy does name it.
- Only the Saudi, UAE and Qatar national days are in the code. Kuwait, Bahrain and Oman are not, so the copy does not say "all Gulf national days", and MSA blurb 3 says «من رمضان إلى الجمعة البيضاء», not «إلى اليوم الوطني».
- `PRODUCT.md` still says occasions show 45 days ahead. The code says 30. Fix `PRODUCT.md`.

---

## 17. Notes for the designer and developer

**Digits.** Use Western digits (0-9) in both versions. That is the norm for SaaS and digital products in Egypt and the Gulf, and it matches the tabular figures in the ledger. Keep the thousands separator as a Latin comma (1,030), not the Arabic «٬».

**Currency.** Keep the English form, "$410". In the copy above it is written with a leading LRM (‎). In the markup, wrap every figure in `<bdi>` or `<span dir="ltr">` so the "$" stays on the left and the figure does not flip in RTL. Local currencies go after the figure as ر.س / د.إ.

**RTL layout for the Arabic page** (`<html lang="ar" dir="rtl">`):
- The Arabic font is Alexandria, via `:lang(ar)`, as `DESIGN.md` already specifies.
- **Letter-spacing must be 0 for Arabic.** `.lp-display` uses `-.055em`, `.lp-desk .h` uses `-.04em`, and the headings use `-.02em`. Negative tracking breaks the joins between Arabic letters.
- **Line-height needs to be about 1.2 or more.** `.lp-display` sets `.92`, which clips the Arabic dots and descenders. Also check `max-width:9ch`: Arabic glyph widths differ, so «مش مجرد وصول.» may wrap badly.
- Mirror these with logical properties:
  - `.lp-mark` (right → left), `.lp-row .v` (`text-align:right` → `end`)
  - `.lp-rail` (`border-right` → `border-inline-end`), `.lp-rail .c` (`float:right`)
  - `.lp-start` (`margin-left:auto` → `margin-inline-start:auto`)
  - the "Forgot password" link (`text-align:right` → `end`), `.pop-tag` (`right:16px` → `inset-inline-end`)
- Do not mirror the check icons, the brand m mark, the step shards, or the navy band's 37.8° cut. The cut is the logo's own angle.
- **Latin inside Arabic text.** Wrap "mrkd", plan names (Free, Starter, Pro, Agency), platform names and "JavaScript" in `<bdi>`. Never put punctuation directly after "mrkd" or a plan name at the end of a line, or the comma or full stop can jump to the wrong side. Starting a paragraph with "mrkd" is fine when the paragraph has `dir="rtl"` set, as in the EG subline.
- **The ledger and desk mockups** show English sample text today. On the Arabic page, either use the Arabic sample rows from section 3 (inside `dir="rtl"`), or keep the English rows and keep the «مثال» badge. The Studio rail stays English (see section 5).
- **Arabic text length.** MSA runs about 15-25% longer than the English, and EG is close to the English length. Watch the hero subline (`max-width:36ch`), the four step cards at 2 columns on mobile, and the SAR/AED line on the plan cards.

---

## English versions of the new sections

Plain English for the three [new section] parts, in the tone of the English landing page, so they can go on the English page too. The English page reads global, so these name no single market.

### Occasions
- **H2:** Every season on your calendar, a month early.
- **Lede:** mrkd knows the dates your market plans around: Ramadan and Eid, national days, White Friday or Black Friday, and more. A month before each one, it shows up in Studio. One click drafts a three-post campaign, and each post goes through review like any other.
- **Small print:** Pick your market in Settings: Egypt, Saudi Arabia, UAE, Qatar, Kuwait, Bahrain or Oman, or Global. Until you do, mrkd goes by where you signed up. Islamic dates are marked "expected", because the moon sighting can move them a day.

### Link-in-bio
- **H2:** A bio link that counts your visits.
- **Lede:** Instagram and TikTok don't allow links in posts, so visits get lost on the way. On paid plans, mrkd gives each brand a link-in-bio page where every link is tracked. You see where each visit came from and tie it to sales.

### Client review link
- **H2:** Send your client a review link on WhatsApp.
- **Lede:** The link opens the posts waiting for their view. No account needed. They say "Looks good" or ask for changes, and you get a note. Their answer never approves, changes or publishes a post. Approval stays with your team.

---

## 18. One post, every format; what every plan includes [new section, Arabic reviewed 2026-10-04]

Added 2026-10-04 for the brand kit, branded images, reels, carousels, Ask mrkd and the Arabic script guard. Status wording follows `docs/investor-video/claims.md`: every carousel, and reels on the channels mrkd cannot send video to (Instagram, TikTok, Facebook, LinkedIn, Slack, Bluesky), are posted by a person; Telegram, Discord and Mastodon get the reel automatically; Facebook and Instagram auto-posting is built and launches after Meta's review. Voice-over is English only. Arabic reviewed 2026-10-04 (MSA and EG): checked against EN and claims.md, no claim stronger than the English, no ratios like 9:16 in Arabic text, no Latin in headings except mrkd. Terms: see the glossary rows for reel, carousel, slides and Ask mrkd. English is in `src/ui/landing-copy.tsx` (EN.make, EN.pricing.included).

### EG
- **H2:** بوست واحد، ومنه الصورة والريل والكاروسيل.
- **Lede:** أي مسودة ممكن تبقى صورة عليها هوية البراند، أو ريل، أو كاروسيل، من غير ما تخرج من mrkd. المتصفح بتاعك هو اللي بيرسمهم، فمفيش تكلفة زيادة. بس كتابة الشرايح والعناوين، وعمل التعليق الصوتي، بيتحسبوا من رصيد الذكاء الاصطناعي في باقتك.
- **Item heading (image):** صورة لكل بوست
  - **Item text:** صورة واقعية معمولة مخصوص للبوست، ومعاها وصف جاهز لقارئات الشاشة. موجودة في كل الباقات.
- **Item heading (brand):** اللوجو والألوان بتوعك على الصورة
  - **Item text:** بتظبط هوية البراند مرة واحدة: اللوجو، ولونين، وخط العنوان. وبعدها mrkd بيحط عنوان قصير واللوجو والألوان على الصورة، بواحد من 3 تصميمات، طولي أو مربع. والصورة الأصلية بتفضل محفوظة.
- **Item heading (reel):** ريل من نفس البوست
  - **Item text:** فيديو طولي بمقاس الريلز فيه صورة البوست ولحد 4 سطور كلام، بيتعمل على المتصفح بتاعك مجانًا. 3 ستايلات بلون البراند، وتعليق صوتي لو حبيت، بالإنجليزي بس دلوقتي. والمزيكا بتضيفها من تطبيق المنصة وإنت بتنزّل الريل.
- **Item heading (carousel):** كاروسيل، وملف جاهز للينكدإن
  - **Item text:** mrkd بيحوّل البوست لكاروسيل من 3 لحد 8 شرايح بأسلوب البراند ولغته، وبعدين يجمعهم في ملف PDF واحد تنزّله كمستند على لينكدإن. الكاروسيل فريقك بينزّله بنفسه، والملفات بتبقى جاهزة مع التنبيه.
- **Item heading (ask):** اسأل mrkd عن أرقامك
  - **Item text:** اسأله أنهي بوست جاب أكتر فلوس الشهر اللي فات، أو تنزّل إيه في المناسبة الجاية. بيرد من بيانات حسابك: بوستاتك ونتايجك وحملاتك، بالإنجليزي أو بالعربي باللهجة اللي البراند بيكتب بيها، ولو البيانات مش عنده بيقولك بصراحة. والأفكار اللي بيقترحها تبقى مسودات بضغطة واحدة، ومش بينشر أي حاجة لوحده.
- **Item heading (guard):** العربي يفضل عربي
  - **Item text:** ساعات نماذج الذكاء الاصطناعي بتدخّل كلمة بحروف لغة تانية وسط الكلام العربي. mrkd بيراجع كل بوست عربي بيكتبه، ويخلّي النموذج يصلّحه، واللي يفضل من الكلام ده بيشيله. وأسامي البراندات المكتوبة بحروف إنجليزي بتفضل زي ما هي.
- **Small print:** فريقك بينزّل بنفسه الكاروسيل على أي منصة، والريلز على المنصات اللي mrkd مش بيقدر يبعتلها فيديو: إنستجرام وتيك توك وفيسبوك ولينكدإن وسلاك وبلوسكاي. بيوصلك تنبيه في الميعاد والملفات جاهزة تحمّلها. أما تيليجرام وديسكورد وماستودون فالريل بيتنشر عليهم لوحده. والنشر التلقائي على فيسبوك وإنستجرام جاهز، وهيشتغل بعد ما ميتا تخلّص مراجعتها.
- **Pricing: heading:** موجود في كل باقة، حتى المجانية
- **Pricing: image:** صورة بالذكاء الاصطناعي لكل بوست، ومعاها وصف لقارئات الشاشة
- **Pricing: brand:** هوية البراند، وصور عليها اللوجو والألوان بتوعك
- **Pricing: reel:** عمل الريلز، وتعليق صوتي بالإنجليزي لو حبيت
- **Pricing: carousel:** الكاروسيل، وملف PDF تنزّله كمستند على لينكدإن
- **Pricing: ask:** «اسأل mrkd» بالإنجليزي أو بالعربي بلهجة البراند
- **Pricing: guard:** مراجعة الحروف الغريبة في كل بوست عربي mrkd بيكتبه
- **Pricing: note:** ردود «اسأل mrkd»، وكتابة الشرايح، والعناوين اللي بالذكاء الاصطناعي، والتعليق الصوتي، كلها بتتحسب من نفس رصيد الذكاء الاصطناعي الشهري اللي بتتحسب منه مسودات البوستات. أما الصور، والصور اللي عليها هوية البراند، والريلز، فمش بتتحسب منه.

### MSA
- **H2:** منشور واحد، ومنه الصورة والريل والكاروسيل.
- **Lede:** يمكنك تحويل أي مسودة إلى صورة تحمل هوية علامتك، أو ريل، أو كاروسيل، دون أن تغادر mrkd. يتولى متصفحك إعدادها دون أي تكلفة إضافية، أما كتابة نصوص الشرائح والعناوين، وإنشاء التعليق الصوتي، فتُحتسب من رصيد الذكاء الاصطناعي في باقتك.
- **Item heading (image):** صورة لكل منشور
  - **Item text:** صورة واقعية تُنشأ خصيصًا للمنشور، ومعها نص بديل لقارئات الشاشة يُكتب لك تلقائيًا. مشمولة في جميع الباقات.
- **Item heading (brand):** شعارك وألوانك على الصورة
  - **Item text:** تضبط هوية علامتك مرة واحدة: الشعار، ولونين، وخط العنوان. ثم يضع mrkd عنوانًا قصيرًا وشعارك وألوانك على الصورة، بأحد ثلاثة تصاميم، بمقاس طولي أو مربع. وتبقى الصورة الأصلية محفوظة.
- **Item heading (reel):** ريل من المنشور نفسه
  - **Item text:** فيديو عمودي بمقاس الريلز يجمع صورة المنشور وما يصل إلى أربعة أسطر من النص، يُصنع في متصفحك مجانًا. ثلاثة أنماط مع لون علامتك، وتعليق صوتي اختياري بالإنجليزية فقط حاليًا. أما الموسيقى فتضيفها من تطبيق المنصة عند النشر.
- **Item heading (carousel):** كاروسيل، ومستند جاهز للينكدإن
  - **Item text:** يحوّل mrkd المنشور إلى ما بين 3 و8 شرائح بأسلوب علامتك ولغتها، ثم يجمعها في ملف PDF واحد تنشره مستندًا على لينكدإن. ينشر فريقك الكاروسيل بنفسه، ويصله التذكير ومعه الملفات جاهزة.
- **Item heading (ask):** اسأل mrkd عن أرقامك
  - **Item text:** اسأل عن المنشور الأعلى إيرادًا في الشهر الماضي، أو عمّا تنشره في المناسبة القادمة. يجيبك من واقع بيانات حسابك: منشوراتك ونتائجك وحملاتك، بالإنجليزية أو بالعربية التي تكتب بها علامتك، ويخبرك بوضوح حين لا تتوفر لديه البيانات. وتتحول الأفكار التي يقترحها إلى مسودات بنقرة واحدة، ولا ينشر شيئًا بنفسه.
- **Item heading (guard):** النص العربي يبقى عربيًا
  - **Item text:** قد تُقحم نماذج الذكاء الاصطناعي أحيانًا كلمة بحروف لغة أخرى داخل النص العربي. يفحص mrkd كل منشور عربي يكتبه، ويطلب من النموذج تصحيحه، ثم يحذف ما بقي من تلك الكلمات. أما أسماء العلامات المكتوبة بالحروف اللاتينية فتبقى كما هي.
- **Small print:** ينشر فريقك بنفسه كل كاروسيل، والريلز على المنصات التي لا يستطيع mrkd إرسال الفيديو إليها: إنستغرام وتيك توك وفيسبوك ولينكدإن وسلاك وبلوسكاي. يصلك تذكير في الموعد والملفات جاهزة للتنزيل. أما تيليجرام وديسكورد وماستودون فيُنشر عليها الريل تلقائيًا. والنشر التلقائي على فيسبوك وإنستغرام جاهز، ويُطلق بعد اكتمال مراجعة ميتا.
- **Pricing: heading:** مشمول في كل باقة، بما فيها المجانية
- **Pricing: image:** صورة بالذكاء الاصطناعي لكل منشور، مع نص بديل
- **Pricing: brand:** هوية العلامة، وصور تحمل شعارك وألوانك
- **Pricing: reel:** إنشاء الريلز، مع تعليق صوتي اختياري بالإنجليزية
- **Pricing: carousel:** الكاروسيل، وملف PDF تنشره مستندًا على لينكدإن
- **Pricing: ask:** «اسأل mrkd» بالإنجليزية أو بالعربية التي تكتب بها علامتك
- **Pricing: guard:** فحص الحروف الدخيلة في كل منشور عربي يكتبه mrkd
- **Pricing: note:** إجابات «اسأل mrkd»، ونصوص الشرائح، والعناوين المكتوبة بالذكاء الاصطناعي، والتعليق الصوتي، كلها تُحتسب من رصيد الذكاء الاصطناعي الشهري نفسه الذي تُحتسب منه مسودات المنشورات. أما الصور، والصور التي تحمل هوية علامتك، والريلز، فلا تُحتسب منه.
