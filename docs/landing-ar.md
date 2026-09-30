# mrkd landing page: Arabic copy

Two full versions of the landing page and the pricing page headings.

- **EG**: Egyptian Arabic for Egypt. Business-friendly, not street slang.
- **MSA**: Modern Standard Arabic for Saudi Arabia, the UAE and the Gulf. Also safe as the pan-Arab fallback.

Source of truth: `PRODUCT.md`, `DESIGN.md`, and the `Landing` and `Pricing` components in `src/ui/pages.tsx`. The order below follows the English page. Three sections are **not on the English page yet**: occasions, link-in-bio, and the client review link. They are marked **[new section]**. Add them to the English page too, or leave them out of the Arabic one.

Rules followed throughout:
- The brand name stays in Latin letters, lowercase: **mrkd**. See the RTL notes for how to place it.
- No invented numbers, customers or testimonials. The ledger and desk figures come from the English page and keep their **مثال** (example) badge.
- Instagram, TikTok, Facebook, X, Threads and WhatsApp are never described as auto-posting. The team posts them, and mrkd reminds them.
- Digits: Western (0-9) in both versions. See the notes at the end.

---

## 0. Page `<title>` and meta description

### Landing page

| | EG | MSA |
|---|---|---|
| `<title>` | mrkd — تسويق تقدر تقيسه بالفلوس | mrkd — تسويق تُقاس نتائجه بالإيرادات |
| meta description | بوستاتك بتتكتب وتتعتمد وتتنشر، وتعرف كل بوست فيهم جاب كام. إيرادات، مش مجرد وصول. ابدأ مجانًا مع mrkd. | يكتب mrkd منشوراتك بأسلوب علامتك، ويتابعها حتى الاعتماد والنشر، ثم يضع أمامك ما حقّقه كلّ منشور. إيرادات، لا مجرد وصول. ابدأ مجانًا. |

### Pricing page

| | EG | MSA |
|---|---|---|
| `<title>` | الأسعار — mrkd | الأسعار والباقات — mrkd |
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
- **Subline:** mrkd بيكتب بوستاتك، ويمشّيها لحد الموافقة والنشر، وفي الآخر يقولك كل بوست جاب كام فلوس.
- **Subline, shorter alternative:** مع mrkd، بوستاتك بتتكتب وتتعتمد وتتنشر، وتعرف كل بوست فيهم جاب كام.
- **Primary CTA:** ابدأ مجانًا
- **Secondary CTA:** شوف إزاي بيشتغل

A/B headline options:
- B: فلوس، / مش لايكات. (sharper and more consumer. It suits owners of a café or shop.)
- C: مبيعات، / مش ريتش. (uses "ريتش", the word Egyptian marketers actually say. Only for a marketer audience.)

### MSA
- **Headline, line 1:** إيرادات،
- **Headline, line 2 (grey):** لا مجرد وصول.
- **Subline:** يكتب mrkd منشوراتك بأسلوب علامتك، ويتابعها حتى الاعتماد والنشر، ثم يضع أمامك ما حقّقه كلّ منشور من مال.
- **Primary CTA:** ابدأ مجانًا
- **Secondary CTA:** تعرّف على طريقة العمل

A/B headline options:
- B: العائد، / لا الانتشار.
- C: نقيس المبيعات، / لا المشاهدات.

Alternative primary CTA for both versions: **جرّب مجانًا**. It works better if the test shows people hesitate to "start".

---

## 3. Proof section and the example ledger

### EG
- **H2:** كل بوست، وجنبه جاب كام.
- **Lede:** المصروف والإيراد بتسجّلهم إنت لكل بوست، والكليكات جاية من لينكاتك المتتبَّعة، والتفاعل من المنصة نفسها. مفيش أرقام متقدّرة ولا تخمين، فالرقم اللي بتعرضه على مديرك أو عميلك هو الرقم الحقيقي.

### MSA
- **H2:** كلّ منشور، ومعه ما حقّقه.
- **Lede:** تسجّل الإنفاق والإيراد لكلّ منشور، وتأتي النقرات من روابطك المتتبَّعة، والتفاعل من المنصّة نفسها. لا تقديرات ولا نماذج افتراضية، فالرقم الذي تعرضه على إدارتك أو عميلك هو الرقم الفعلي.

### Ledger card (example, labelled)

| Element | English | EG | MSA |
|---|---|---|---|
| Card title | An example week | أسبوع على سبيل المثال | مثال: أسبوع من المنشورات |
| Badge | Example | مثال | مثال |
| Footer label | Earned on $150 of spend | العائد على مصروف ‎$150 | العائد مقابل إنفاق ‎$150 |
| Footer figure | $410 | ‎$410 | ‎$410 |
| aria-label | Example: a week of posts and what each earned, $410 on $150 of spend | مثال: أسبوع بوستات وكل بوست جاب كام، ‎$410 على مصروف ‎$150 | مثال: أسبوع من المنشورات وما حقّقه كلٌّ منها، ‎$410 مقابل إنفاق ‎$150 |

Row status notes. The format is `[step], [note]`:

| English | EG | MSA |
|---|---|---|
| Live, spent $40 | اتنشر، مصروف ‎$40 | تم النشر، إنفاق ‎$40 |
| Scheduled | مجدول | مجدول |

The sample post lines come from the invented brand Nimbus Coffee. They are written fresh in each register, not translated:

| English row | EG | MSA page (Saudi flavour, because the Gulf page should show a Gulf voice) |
|---|---|---|
| Weekend plans? Start them here. New single-origin just dropped. | ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد. | وش خطتك للويكند؟ ابدأها من عندنا. وصلنا بن جديد من مزرعة وحدة. |
| Your laptop, our Wi-Fi and a flat white. | هات اللابتوب، والواي فاي والفلات وايت علينا. | جيب لابتوبك، والواي فاي والفلات وايت علينا. |
| We roast Monday, it's on your desk Wednesday. | بنحمّص الاتنين، ويوصلك على مكتبك الأربع. | نحمّص يوم الاثنين، ويوصلك مكتبك يوم الأربعاء. |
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
| **مجدول** | بينزل في معاده على المنصات اللي mrkd بينشر عليها بنفسه. أما إنستجرام وتيك توك، فبيوصلك تنبيه في المعاد والبوست جاهز تنسخه وتنزّله. |
| **اتنشر** | بيتقاس بالفلوس، بوست ورا بوست، ولينك البايو كمان. |

### MSA
- **H2:** أربع مراحل. لكلّ منشور، في كلّ مرة.
- **Lede:** في كلّ شاشة، ترى أين وصل كلّ منشور ومَن ينتظر. لا شيء يفوتك، ولا يُنشر شيء دون اعتماد.

| Step | Description |
|---|---|
| **مسودة** | تُكتب بأسلوب علامتك التجارية، انطلاقًا من موقعك الإلكتروني أو ملاحظاتك. |
| **قيد المراجعة** | لا يُنشر شيء قبل أن يعتمده الشخص المخوَّل. |
| **مجدول** | يُنشر في موعده على المنصّات التي ينشر عليها mrkd مباشرة. أمّا إنستغرام وتيك توك، فيصلك تذكير في الموعد والمنشور جاهز للنسخ واللصق. |
| **تم النشر** | يُقاس بالمال، منشورًا تلو الآخر، بما في ذلك رابط البايو. |

---

## 5. The Studio desk

### EG
- **H2:** أول حاجة فريقك بيشوفها الصبح.
- **Lede:** الشاشة بتفتح على اللي مستنيك، وعلى البوستات جابت كام. وبحساب واحد تدير كل البراندات اللي معاك.

### MSA
- **H2:** مكتب فريقك، كلّ صباح.
- **Lede:** يفتح على ما ينتظر قرارك، وعلى ما حقّقته المنشورات. وبتسجيل دخول واحد تدير كلّ العلامات التجارية التي تتولّاها.

### The screen mockup

**Keep the mockup's rail, cards and figures in English.** The real app interface is English, per the language policy. An Arabic mockup would show an interface that does not exist, which breaks "never pretend". Translate only the badge and the accessible label:

| Element | English | EG | MSA |
|---|---|---|---|
| Badge | An example morning | صباح على سبيل المثال | مثال: صباح يوم عمل |
| aria-label | Example of the Studio screen: 2 posts need you, posts earned $1,030 in 30 days | مثال لشاشة الاستوديو: بوستين مستنيينك، والبوستات جابت ‎$1,030 في 30 يوم | مثال لشاشة الاستوديو: منشوران بانتظارك، وحقّقت المنشورات ‎$1,030 خلال 30 يومًا |

If the interface is ever localised, these are the mockup strings:

| English | EG | MSA |
|---|---|---|
| 2 posts need you. | بوستين مستنيينك. | منشوران بانتظارك. |
| Posts earned $1,030 in 30 days. | البوستات جابت ‎$1,030 في 30 يوم. | حقّقت المنشورات ‎$1,030 خلال 30 يومًا. |
| Needs you | مستنيك | بانتظارك |
| What earned | اللي جاب فلوس | الأعلى عائدًا |
| 13 min waiting / 1h waiting | مستني من 13 دقيقة / من ساعة | بانتظارك منذ 13 دقيقة / منذ ساعة |

---

## 6. Writes in your customers' language

### EG
- **H2:** بيكتب بلغة عملاءك.
- **Lede:** بتختار اللغة مرة واحدة لكل براند: إنجليزي أو عربي، بالمصري أو السعودي أو الفصحى، أو الاتنين مع بعض. والبوست العربي بيتكتب عربي من الأول، مش مترجم. ولغات تانية جاية مع الوقت.
- **Sample card label:** مصري · تيليجرام
- **Sample post:** ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد.

### MSA
- **H2:** يكتب بلغة عملائك.
- **Lede:** تحدّد اللغة مرة واحدة لكلّ علامة تجارية: الإنجليزية أو العربية، باللهجة المصرية أو السعودية أو بالفصحى، أو باللغتين معًا. والمحتوى العربي يُكتب بالعربية من الأساس، لا ترجمةً. ولغات أخرى في الطريق.
- **Sample card label:** سعودي · تيليجرام
- **Sample post:** وش خطتك للويكند؟ ابدأها من عندنا. وصلنا بن جديد من مزرعة وحدة.

Optional honesty line for both versions, under the lede. It stops Arabic visitors from expecting an Arabic interface:
- EG: واجهة البرنامج بالإنجليزي، والمحتوى بالعربي أو الإنجليزي حسب اختيارك.
- MSA: واجهة المنصّة بالإنجليزية، والمحتوى بالعربية أو الإنجليزية حسب اختيارك.

---

## 7. Built for in-house teams and agencies

### EG
- **H2:** لفرق التسويق جوه الشركات، وللوكالات.

| فرق التسويق الداخلية | الوكالات |
|---|---|
| كل البراندات بتاعتك بحساب واحد | كل عميل ليه مساحة شغل مستقلة لبراندُه |
| إنت اللي بتحدد مين يوافق، وإمتى | صلاحيات مراجعة موزّعة على فريقك |
| إيراد كل بوست، واضح قدام الإدارة | تقارير ولوحات متابعة للعملاء بهوية وكالتك |
| سجل بكل تعديل حصل ومين عمله | تصدّر داتا أي عميل في أي وقت |

### MSA
- **H2:** مصمَّم لفرق التسويق الداخلية وللوكالات.

| فرق التسويق الداخلية | الوكالات |
|---|---|
| جميع علاماتك التجارية بتسجيل دخول واحد | لكلّ عميل مساحة عمل مستقلّة لعلامته |
| أنت تحدّد مَن يعتمد، ومتى | أدوار مراجعة موزّعة على فريقك |
| إيرادات كلّ منشور، واضحة أمام الإدارة العليا | تقارير ولوحات متابعة للعملاء بهوية وكالتك |
| سجلّ تدقيق لكلّ تعديل | صدِّر بيانات أيّ عميل متى احتجت |

---

## 8. Occasions [new section]

The facts come from `src/brain/occasions.ts`. The market is read from the account currency. The lists differ by market, so the two versions name different occasions. Neither version claims every Gulf national day: only the Saudi, UAE and Qatar days are in the code.

### EG
- **H2:** رمضان والعيد والجمعة البيضاء، على الكالندر من بدري.
- **Lede:** mrkd بيعرف مواسم السوق المصري: رمضان، والعيدين، ورأس السنة الهجرية، والجمعة البيضاء، وعيد الأم، وعيد الميلاد المجيد. قبل أي مناسبة بـ45 يوم بتظهر لك في الاستوديو، وبضغطة واحدة بيكتب لك مسودات حملة من 3 بوستات، تراجعها وتعتمدها زي أي بوست.
- **Small print:** التواريخ الهجرية مكتوب جنبها «متوقع»، لأن رؤية الهلال ممكن تقدّمها أو تأخّرها يوم.

### MSA
- **H2:** مواسمك على التقويم قبل أن تحلّ.
- **Lede:** يعرف mrkd مواسم سوقك من عملة حسابك: رمضان، والعيدان، ورأس السنة الهجرية، والجمعة البيضاء، ويوم التأسيس واليوم الوطني السعودي، واليوم الوطني الإماراتي والقطري. تظهر المناسبة في الاستوديو قبل موعدها بـ45 يومًا، وبنقرة واحدة تُكتب لك مسودات حملة من 3 منشورات، تمرّ بالمراجعة والاعتماد كأي منشور.
- **Small print:** التواريخ الهجرية محسوبة وفق تقويم أم القرى وموسومة بـ«متوقَّع»، إذ قد تُقدّمها رؤية الهلال أو تؤخّرها يومًا.

Labels:
- **Expected**: EG «متوقع»، MSA «متوقَّع».
- **Occasion names**: EG رمضان، عيد الفطر، عيد الأضحى، رأس السنة الهجرية، الجمعة البيضاء، عيد الأم، عيد الميلاد المجيد. MSA adds يوم التأسيس، اليوم الوطني السعودي، اليوم الوطني الإماراتي (عيد الاتحاد)، اليوم الوطني القطري.

---

## 9. Link-in-bio [new section]

### EG
- **H2:** لينك بايو بيعدّ لك الزيارات.
- **Lede:** إنستجرام وتيك توك مش بيسمحوا بلينك في البوست، فالزيارات بتضيع في النص. mrkd بيعمل لكل براند صفحة لينك بايو، وكل لينك عليها متتبَّع، فتعرف الزيارات جاية منين وتربطها بالمبيعات.

### MSA
- **H2:** رابط بايو يُحصي كلّ زيارة.
- **Lede:** لا يتيح إنستغرام وتيك توك وضع روابط داخل المنشورات، فتضيع الزيارات بين المنصّة والمتجر. يُنشئ mrkd لكلّ علامة تجارية صفحة رابط بايو، وكلّ رابط فيها متتبَّع، فتعرف مصدر كلّ زيارة وتربطها بالمبيعات.

Check before shipping: tracked links are a paid-plan feature. If bio-page click counts need a paid plan, add "في الباقات المدفوعة" (EG) or "ضمن الباقات المدفوعة" (MSA) to the lede.

---

## 10. Client review link via WhatsApp [new section]

The facts come from `PRODUCT.md` and `client-review.tsx`. The client needs no account. The client's answer only notifies the team. It never approves, changes or publishes a post.

### EG
- **H2:** العميل يراجع من على الواتساب.
- **Lede:** ابعت للعميل لينك على واتساب فيه البوستات اللي مستنية رأيه. يفتحه من غير ما يعمل حساب، ويقول «تمام كده» أو يطلب تعديلات، وإنت بيوصلك إشعار. رده مش بيعتمد ولا بيعدّل ولا بينشر أي بوست؛ الاعتماد بيفضل عند فريقك.

### MSA
- **H2:** عميلك يراجع عبر واتساب.
- **Lede:** أرسل إلى عميلك رابطًا عبر واتساب يضمّ المنشورات التي تنتظر رأيه. يفتحه دون إنشاء حساب، فيردّ بـ«لا ملاحظات» أو يطلب تعديلات، ويصلك إشعار فورًا. ردّه لا يعتمد أيّ منشور ولا يعدّله ولا ينشره؛ يبقى الاعتماد بيد فريقك.

If these pages are ever localised, the button labels are:

| English | EG | MSA |
|---|---|---|
| Looks good | تمام كده | لا ملاحظات |
| Ask for changes | عايز تعديلات | طلب تعديلات |
| Your answer: Looks good | ردّك: تمام كده | ردّك: لا ملاحظات |
| Asked for changes | طلبت تعديلات | طُلبت تعديلات |

---

## 11. Pricing page

### EG
- **H1:** ابدأ مجانًا. ورقّي باقتك لما تجيب تمنها.
- **Lede:** سواء عندك براند واحد أو وكالة بعملائها، البرنامج واحد والحدود بتكبر معاك. مش هنطلب منك كارت عشان تبدأ، وهتلاقي في حسابك براند تجريبي جاهز تتفرّج عليه.
- **Trust H2:** مفيش التزام. تلغي في أي وقت. وبياناتك ملكك.
- **Trust line 1:** الباقات المدفوعة بتضيف تتبّع الكليكات على لينكاتك. غير كده، الباقات الأعلى بترفع الحدود بس.
- **Trust line 2:** ابدأ مجانًا، ورقّي من الإعدادات جوه البرنامج لما الباقة تجيب تمنها.

### MSA
- **H1:** ابدأ مجانًا، وانتقل إلى باقة مدفوعة حين تُثبت جدواها.
- **Lede:** سواء كنت تدير علامة واحدة أو وكالة بعملائها، فالمنصّة واحدة، وتتّسع حدودها مع توسّع أعمالك. التسجيل لا يتطلّب بطاقة دفع، وفي كلّ حساب علامة تجريبية جاهزة للاستكشاف.
- **Trust H2:** بلا التزام. ألغِ متى شئت. بياناتك ملكك.
- **Trust line 1:** تضيف الباقات المدفوعة تتبّع النقرات على روابطك، وفيما عدا ذلك ترفع الباقات الأعلى الحدود فقط.
- **Trust line 2:** ابدأ مجانًا، ورقِّ باقتك من الإعدادات داخل المنصّة متى أثبتت جدواها.

### Plan card strings

Plan names stay in Latin (Free, Starter, Pro) because they match the app and the invoices. Where a sentence needs an Arabic word for Free, use المجانية.

| English | EG | MSA |
|---|---|---|
| $0 | ‎$0 | ‎$0 |
| $29/mo | ‎$29 في الشهر | ‎$29 شهريًا |
| $99/mo | ‎$99 في الشهر | ‎$99 شهريًا |
| 1 brand | براند واحد | علامة تجارية واحدة |
| 3 brands | 3 براندات | 3 علامات تجارية |
| Unlimited brands | براندات بلا حدود | علامات تجارية غير محدودة |
| 30 AI-drafted posts a month | 30 مسودة بوست بالذكاء الاصطناعي في الشهر | 30 مسودة منشور بالذكاء الاصطناعي شهريًا |
| 300 … | 300 مسودة بوست … | 300 مسودة منشور … |
| 2,000 … | 2,000 مسودة بوست … | 2,000 مسودة منشور … |
| 1 team member | عضو واحد في الفريق | عضو واحد في الفريق |
| 3 / 10 team members | 3 / 10 أعضاء في الفريق | 3 / 10 أعضاء في الفريق |
| 1 channel | قناة واحدة | قناة واحدة |
| 3 channels | 3 قنوات | 3 قنوات |
| Unlimited channels | قنوات بلا حدود | قنوات غير محدودة |
| Click tracking on your links | تتبّع الكليكات على لينكاتك | تتبّع النقرات على روابطك |
| Recommended | ننصح بيها | موصى بها |
| Start free | ابدأ مجانًا | ابدأ مجانًا |
| Start free, upgrade in-app | ابدأ مجانًا، ورقّي من جوه البرنامج | ابدأ مجانًا، ورقِّ من داخل المنصّة |
| Couldn't load plans. Start free and pick a plan in-app. | معرفناش نحمّل الباقات. ابدأ مجانًا واختار باقتك من جوه البرنامج. | تعذّر تحميل الباقات. ابدأ مجانًا واختر باقتك من داخل المنصّة. |
| Enable JavaScript to see live plans, or start free at the signup page. | فعّل JavaScript عشان تشوف الباقات، أو ابدأ مجانًا من صفحة التسجيل. | فعّل JavaScript لعرض الباقات، أو ابدأ مجانًا من صفحة التسجيل. |

Arabic noun forms change with the number: 1 is singular, 2 is dual, 3 to 10 take the plural, and 11 and up take the singular. The code in `pages.tsx` uses English `n === 1 ? '' : 's'` logic, so it cannot build these strings. Use a fixed string for each real limit (1, 3, 10, 30, 300, 2,000), as in the table above.

---

## 12. Final signup section (id="start")

### EG
- **H2:** شوفه شغّال على براند كامل الأول.
- **Lede:** البداية مجانية. حسابك بييجي معاه مساحة تجريبية: براند جاهز ببوستاته وموافقاته وأرقامه التجريبية.
- **Checks:**
  - لفّ في البراند التجريبي قبل ما تجهّز براندك
  - بيتعرّف على براندك من موقعك في حوالي 30 ثانية
  - بيقيس كل بوست بالفلوس، مش باللايكات

### MSA
- **H2:** شاهده يعمل على علامة تجارية مكتملة أولًا.
- **Lede:** البدء مجاني. يأتي حسابك مع مساحة عمل تجريبية: علامة تجارية مكتملة بمنشوراتها واعتماداتها وأرقامها التجريبية.
- **Checks:**
  - استكشف العلامة التجريبية قبل إعداد علامتك
  - يتعرّف على علامتك من موقعك الإلكتروني في نحو 30 ثانية
  - يقيس كلّ منشور بالمال، لا بالإعجابات

### Signup and login box

| English | EG | MSA |
|---|---|---|
| Start free | ابدأ مجانًا | ابدأ مجانًا |
| Set up your workspace in two minutes. | جهّز مساحة شغلك في دقيقتين. | جهّز مساحة عملك في دقيقتين. |
| Company name | اسم الشركة | اسم الشركة |
| Email | الإيميل | البريد الإلكتروني |
| Password | كلمة السر | كلمة المرور |
| Create account | افتح حسابك | إنشاء حساب |
| By creating an account you agree to the Terms and Privacy Policy. | لما تفتح حساب، تبقى موافق على الشروط وسياسة الخصوصية. | بإنشائك حسابًا، فإنك توافق على الشروط وسياسة الخصوصية. |
| Already have an account? Log in | عندك حساب؟ سجّل دخولك | لديك حساب؟ سجّل الدخول |
| Welcome back | أهلًا بيك تاني | مرحبًا بعودتك |
| Log in to your workspace. | ادخل على مساحة شغلك. | سجّل الدخول إلى مساحة عملك. |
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
| Legal | قانوني | الشؤون القانونية |
| Terms of Service | شروط الخدمة | شروط الخدمة |
| Privacy Policy | سياسة الخصوصية | سياسة الخصوصية |
| Data Processing Addendum | ملحق معالجة البيانات | ملحق معالجة البيانات |
| All legal documents | كل المستندات القانونية | جميع المستندات القانونية |
| Contact | تواصل معنا | تواصل معنا |
| © [COMPANY LEGAL NAME]. All rights reserved. | © [COMPANY LEGAL NAME]. جميع الحقوق محفوظة. | © [COMPANY LEGAL NAME]. جميع الحقوق محفوظة. |
| Operated from [JURISDICTION]. | يُدار من [JURISDICTION]. | يُدار من [JURISDICTION]. |
| Designed, built & marketed by [logo] · Design · Digital · Marketing | تصميم وتطوير وتسويق [logo] · تصميم · حلول رقمية · تسويق | تصميم وتطوير وتسويق [logo] · تصميم · حلول رقمية · تسويق |

About the credit line: in Arabic the service list repeats the verbs, so it sounds like an echo. **Recommendation:** keep the credit line in English on both Arabic pages. It is a brand signature, like the PUSH Holding logo. Use the Arabic only if every English string must go.

Cookie banner, in case the Arabic page shows it:
- EG: **الكوكيز.** بنستخدم كوكي واحدة ضرورية بس عشان تفضل مسجّل دخول. مفيش كوكيز إعلانات، ولا تتبّع من طرف تالت، ولا أدوات تحليل.
- MSA: **ملفات تعريف الارتباط.** نستخدم ملفًا واحدًا ضروريًا فقط لإبقائك مسجّلًا الدخول. لا نستخدم ملفات إعلانية، ولا تتبّعًا من أطراف خارجية، ولا أدوات تحليل.

---

## 14. WhatsApp share blurbs

Paste-ready. Each fits in one WhatsApp preview.

### EG
1. لقيت أداة اسمها mrkd بتكتب بوستات البراند وتوريك كل بوست جاب كام فلوس، مش بس كام لايك. البداية مجانية: mrkd.pushholding.com
2. لو بتدير سوشيال لبراند أو لعملاء: mrkd بيكتب البوستات، يعدّيها على الموافقة، ويقيسها بالإيراد. جرّبه: mrkd.pushholding.com
3. رمضان جاي. mrkd بيحط المواسم على الكالندر وبيجهّز لك مسودات حملة بضغطة. ابدأ مجانًا: mrkd.pushholding.com

### MSA
1. تعرّفت على mrkd: يكتب منشورات علامتك التجارية، ويمرّرها للاعتماد، ويُظهر لك إيرادات كلّ منشور. البدء مجاني: mrkd.pushholding.com
2. لفرق التسويق والوكالات: أداة واحدة من كتابة المنشور حتى قياس عائده بالمال. جرّب mrkd مجانًا: mrkd.pushholding.com
3. مواسمك على التقويم قبل أن تحلّ، من رمضان إلى اليوم الوطني، مع مسودات حملة جاهزة للمراجعة. ابدأ مجانًا مع mrkd: mrkd.pushholding.com

EG blurb 3 depends on the season. Use it in the 4 to 6 weeks before Ramadan, and swap "رمضان جاي" for "العيد جاي" or "الجمعة البيضاء جاية" as needed. MSA blurb 3 works all year.

Optional hashtags, if a blurb is posted to social media rather than WhatsApp: #تسويق_رقمي #التسويق_بالمحتوى #mrkd #DigitalMarketing #MarketingROI

---

## 15. Glossary (English → Arabic)

Use these terms in the Arabic help pages, emails and generated copy. Buttons and labels in the app stay English, per the language policy.

| English | EG | MSA | Note |
|---|---|---|---|
| mrkd | mrkd | mrkd | Latin letters, lowercase. Never transliterate it. |
| post | بوست | منشور | |
| brand | براند | علامة تجارية (short form: علامة) | |
| brief | بريف | الموجز / البريف | Gulf agencies say "البريف" too. |
| Draft | مسودة | مسودة | |
| In review | في المراجعة | قيد المراجعة | |
| Scheduled | مجدول | مجدول | |
| Live | اتنشر | تم النشر | Not "منشور": in MSA that word already means "post". |
| approve / approval | يوافق / موافقة | يعتمد / اعتماد | |
| approver (role) | المسؤول عن الموافقة | المُعتمِد | |
| editor (role) | المحرر | المحرّر | |
| viewer (role) | مشاهد | مُطّلع | |
| reviewer | مراجع | مُراجِع | |
| Studio | الاستوديو | الاستوديو | Product name for the screen. |
| Review queue | قايمة المراجعة | قائمة المراجعة | |
| Calendar | الكالندر / التقويم | التقويم | |
| workspace | مساحة شغل | مساحة عمل | |
| account | حساب | حساب | |
| Brand brain | ذاكرة البراند | ذاكرة العلامة | "عقل" sounds odd in Arabic. |
| tracked link | لينك متتبَّع | رابط متتبَّع | |
| link-in-bio / bio link | لينك البايو | رابط البايو | |
| click | كليك | نقرة | |
| spend | مصروف | إنفاق | |
| revenue | إيراد | إيراد / إيرادات | |
| ROI | العائد على الاستثمار (ROI) | العائد على الاستثمار (ROI) | Keep "ROI" in brackets. Marketers know it. |
| reach | وصول / ريتش | وصول | |
| channel | قناة | قناة | |
| connector | ربط / ربط المنصة | أداة ربط | |
| "I posted it" | «نزّلته» | «تم النشر يدويًا» | |
| reminder | تنبيه | تذكير | |
| occasion | مناسبة / موسم | مناسبة | |
| expected (date) | متوقع | متوقَّع | |
| White Friday | الجمعة البيضاء | الجمعة البيضاء | |
| client review link | لينك مراجعة العميل | رابط مراجعة العميل | |
| Looks good | تمام كده | لا ملاحظات | Must not suggest approval. |
| Ask for changes | عايز تعديلات | طلب تعديلات | |
| audit trail | سجل التعديلات | سجلّ التدقيق | |
| sample brand / workspace | براند تجريبي / مساحة تجريبية | علامة تجريبية / مساحة عمل تجريبية | |
| plan | باقة | باقة | |
| upgrade | رقّي | رقِّ / ترقية | |
| Recommended | ننصح بيها | موصى بها | Never "الأكثر طلبًا". There is no sales data to back that. |
| AI-drafted | مسودة بالذكاء الاصطناعي | مسودة بالذكاء الاصطناعي | |
| white-labelled | بهوية وكالتك | بهوية وكالتك | |
| weekly digest | الملخص الأسبوعي | الملخص الأسبوعي | |

---

## 16. English phrases that don't translate well, and how I handled them

| English | Problem | What I did |
|---|---|---|
| Revenue, not reach. | The English works through alliteration (R/R), and Arabic has no equivalent. "وصول" alone sounds like logistics. | Used "مجرد": «مش مجرد وصول» / «لا مجرد وصول». The point becomes "reach is not enough", not "reach is bad". The EG and MSA A/B options give sharper alternatives. |
| Live (step name) | In MSA, "منشور" means both "post" and "published". | MSA uses «تم النشر» and EG uses «اتنشر». |
| Looks good (client button) | A literal «يبدو جيدًا» is a calque. «موافق» suggests approval, and the product says the client's answer never approves anything. | MSA uses «لا ملاحظات» (no notes). It is honest and natural in Gulf business. EG uses «تمام كده». |
| See it with a real brand first. | The sample brand is invented, so «حقيقي» (real) would pretend. | Used «براند كامل» / «علامة تجارية مكتملة» (complete, finished). |
| brand voice / in your brand's voice | «صوت البراند» is a calque. | Used «بأسلوب البراند» / «بأسلوب علامتك التجارية». |
| Your boss | Too casual for Gulf B2B. | EG keeps «مديرك». MSA uses «إدارتك» (your management). |
| Nothing is modelled | "Modelled" has no clean Arabic word. | EG says «مفيش أرقام متقدّرة ولا تخمين» (no estimated figures, no guessing). MSA says «لا تقديرات ولا نماذج افتراضية». |
| Upgrade when it pays for itself | A literal MSA version («حين تغطّي تكلفتها») sounded translated in QA. | EG uses the native idiom «لما تجيب تمنها». MSA uses «حين تُثبت جدواها» (when it proves its worth). |
| From brief to revenue | "Brief" has no neat MSA word, and «الموجز» sounds like a newspaper. | EG keeps «البريف», which the industry uses. MSA uses «من الفكرة إلى الإيراد». The meaning shifts slightly, from "brief" to "idea". |
| Your team's desk, every morning. | «مكتب» reads as a physical desk in EG. | EG is rewritten from the idea: «أول حاجة فريقك بيشوفها الصبح». MSA keeps «مكتب فريقك» because it reads fine in formal register. |
| POV: the cafe that lets you stay all day. | "POV:" is an English meme format and sounds odd in Arabic. | Rewritten as a local joke in each dialect. |
| Credit line (Designed, built & marketed by …) | The Arabic sounds like an echo next to the services list. | Recommend keeping it in English as a brand signature. The Arabic is supplied if needed. |
| Existing Arabic sample in `pages.tsx` («خطط الويك إند؟ ابدأها من عندنا…») | «خطط الويك إند؟» is a word-for-word calque. | Suggested «ناوي على إيه الويك إند؟ ابدأه من عندنا. لسه واصلنا بن سينجل أوريجن جديد.» Not edited in the source, as instructed. |

Market facts that shaped the copy:
- Egypt has no national day in `occasions.ts`, and Egypt follows Dar al-Ifta moon sighting, not Umm al-Qura. The EG occasions copy therefore lists Egyptian dates (Mother's Day, Coptic Christmas) and does not name Umm al-Qura. The MSA copy does name it.
- Only the Saudi, UAE and Qatar national days are in the code. Kuwait, Bahrain and Oman are not, so the copy does not say "all Gulf national days".

---

## 17. Notes for the designer and developer

**Digits.** Use Western digits (0-9) in both versions. That is the norm for SaaS and digital products in Egypt and the Gulf, and it matches the tabular figures in the ledger. Keep the thousands separator as a Latin comma (1,030), not the Arabic «٬».

**Currency.** Keep the English form, "$410". In the copy above it is written with a leading LRM (‎). In the markup, wrap every figure in `<bdi>` or `<span dir="ltr">` so the "$" stays on the left and the figure does not flip in RTL.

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
- **Latin inside Arabic text.** Wrap "mrkd", platform names and "JavaScript" in `<bdi>`. Never put punctuation directly after "mrkd" at the end of a line, or the comma or full stop can jump to the wrong side. Starting a paragraph with "mrkd" is fine when the paragraph has `dir="rtl"` set, as in the EG subline.
- **The ledger and desk mockups** show English sample text today. On the Arabic page, either use the Arabic sample rows from section 3 (inside `dir="rtl"`), or keep the English rows and keep the «مثال» badge. The Studio rail stays English (see section 5).
- **Arabic text length.** MSA runs about 15-25% longer than the English, and EG is close to the English length. Watch the hero subline (`max-width:36ch`) and the four step cards at 2 columns on mobile.
