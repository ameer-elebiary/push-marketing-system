// src/ui/legal.tsx
var Ph = /* @__PURE__ */ __name(({ t }) => /* @__PURE__ */ jsxDEV("code", { class: "lg-ph", children: t }), "Ph");
var LegalNav = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("nav", { class: "mk-nav", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("a", { class: "pm-brand", href: "/", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
    "PUSH ",
    /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:4px", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/pricing", children: "Pricing" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/login", children: "Log in" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-accent", href: "/#start", children: "Start free" })
  ] })
] }) }), "LegalNav");
var DraftBanner = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { class: "lg-draft", role: "note", children: [
  /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxDEV("path", { d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h16.9a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" }),
    /* @__PURE__ */ jsxDEV("path", { d: "M12 9v4" }),
    /* @__PURE__ */ jsxDEV("path", { d: "M12 17h.01" })
  ] }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    /* @__PURE__ */ jsxDEV("b", { children: "DRAFT \u2014 template only. Not legal advice." }),
    " This document is scaffolding for the operator to complete with qualified counsel. Review it with a qualified lawyer in the relevant jurisdiction before relying on it or publishing it. Every value shown in square brackets is a placeholder to be replaced."
  ] })
] }), "DraftBanner");
var LegalDoc = /* @__PURE__ */ __name(({
  title: title2,
  eyebrow,
  desc,
  children
}) => /* @__PURE__ */ jsxDEV(Layout, { title: `${title2} \u2014 PUSH Marketing System`, description: desc, wide: true, chrome: /* @__PURE__ */ jsxDEV(LegalNav, {}), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "lg", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: eyebrow }),
    /* @__PURE__ */ jsxDEV("h1", { class: "pm-title", children: title2 }),
    /* @__PURE__ */ jsxDEV(DraftBanner, {}),
    /* @__PURE__ */ jsxDEV("p", { class: "lg-meta", children: [
      "Effective date: ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[EFFECTIVE DATE]" }),
      " \xB7 Party: ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
      " \xB7 Status: DRAFT"
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "lg-doc", children })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Footer, {}),
  /* @__PURE__ */ jsxDEV(ConsentBanner, {})
] }), "LegalDoc");
var Footer = /* @__PURE__ */ __name(({ compact }) => compact ? /* @__PURE__ */ jsxDEV("footer", { class: "pm-foot compact", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-btm", children: [
  /* @__PURE__ */ jsxDEV("span", { children: [
    "\xA9 ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " \u2014 PUSH Marketing System."
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-links", children: [
    /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms" }),
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy" }),
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "DPA" }),
    /* @__PURE__ */ jsxDEV("a", { href: "/pricing", children: "Pricing" }),
    /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }) })
  ] })
] }) }) }) : /* @__PURE__ */ jsxDEV("footer", { class: "pm-foot", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-top", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-brand", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "b", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
        "PUSH ",
        /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
      ] }),
      /* @__PURE__ */ jsxDEV("small", { children: "Your marketing department, as software." })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-nav", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-col", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "h", children: "Product" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/pricing", children: "Pricing" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/#start", children: "Start free" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/login", children: "Log in" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-col", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "h", children: "Legal" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms of Service" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
        /* @__PURE__ */ jsxDEV("a", { href: "/legal", children: "All legal documents" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-col", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "h", children: "Contact" }),
        /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }) }),
        /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }) })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-foot-btm", children: [
    /* @__PURE__ */ jsxDEV("span", { children: [
      "\xA9 ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
      ". All rights reserved."
    ] }),
    /* @__PURE__ */ jsxDEV("span", { children: [
      "Operated from ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
      "."
    ] })
  ] })
] }) }), "Footer");
var ConsentBanner = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { id: "pm-consent", class: "pm-consent", role: "region", "aria-label": "Cookie notice", hidden: true, children: /* @__PURE__ */ jsxDEV("div", { class: "pm-consent-in", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    /* @__PURE__ */ jsxDEV("b", { children: "Cookies." }),
    " We use a single strictly-necessary cookie to keep you signed in. We run no advertising cookies, no third-party tracking, and no analytics.",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Read our Privacy Policy" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "acts", children: /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-accent", "data-consent-ack": "", children: "Got it" }) })
] }) }), "ConsentBanner");
var LegalIndex = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Legal", eyebrow: "Legal & compliance", desc: "PUSH Marketing System \u2014 terms, privacy and data-processing documents.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "These documents govern your use of the PUSH Marketing System. They are provided here as",
    " ",
    /* @__PURE__ */ jsxDEV("b", { children: "drafts" }),
    " for the operator to finalise with counsel before launch."
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "lg-index", children: [
    /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Terms of Service" }),
      /* @__PURE__ */ jsxDEV("span", { children: "The agreement to use the service \u2014 accounts, acceptable use, generated content, publishing, fees and liability." })
    ] }),
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Privacy Policy" }),
      /* @__PURE__ */ jsxDEV("span", { children: "What personal data we collect, how we use it, who processes it, how long we keep it, and your rights." })
    ] }),
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "Data Processing Addendum" }),
      /* @__PURE__ */ jsxDEV("span", { children: "For customers who are data controllers \u2014 roles, security, sub-processors and data-subject requests." })
    ] })
  ] })
] }), "LegalIndex");
var Terms = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Terms of Service", eyebrow: "Legal", desc: "The terms governing your use of the PUSH Marketing System.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "These Terms of Service (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "Terms" }),
    ") are a legal agreement between you and",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " (",
    /* @__PURE__ */ jsxDEV("b", { children: "we" }),
    ", ",
    /* @__PURE__ */ jsxDEV("b", { children: "us" }),
    "), the operator of the PUSH Marketing System (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "Service" }),
    "). By creating an account or using the Service you agree to these Terms. If you do not agree, do not use the Service."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "1. The Service" }),
  /* @__PURE__ */ jsxDEV("p", { children: "The Service is a multi-tenant, software-as-a-service marketing platform. It uses artificial-intelligence models to help you produce marketing content (text and images) for one or more brands, schedule and publish that content to channels you connect, and report on the results. The Service is provided on a subscription basis under the plan you select." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "2. Accounts and eligibility" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: "You must be at least 18 years old and able to form a binding contract to use the Service." }),
    /* @__PURE__ */ jsxDEV("li", { children: "You are responsible for the accuracy of your account information and for all activity under your account and that of the members you invite." }),
    /* @__PURE__ */ jsxDEV("li", { children: "You are responsible for keeping your credentials confidential and for the roles you grant to team members." }),
    /* @__PURE__ */ jsxDEV("li", { children: "You must have the authority to bind the organisation on whose behalf you register." })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "3. Acceptable use" }),
  /* @__PURE__ */ jsxDEV("p", { children: "You agree not to use the Service to:" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: "break any applicable law or regulation, or infringe anyone's rights;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "generate or publish content that is unlawful, deceptive, harassing, hateful, or that you do not have the rights to use;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "impersonate any person or organisation, or misrepresent your affiliation;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "attempt to breach, probe, overload, or circumvent the security or rate limits of the Service, or access another tenant's data;" }),
    /* @__PURE__ */ jsxDEV("li", { children: "violate the terms of any third-party channel you connect (for example a social platform's own rules)." })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "4. AI-generated content and ownership" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service produces content using AI models. As between you and us, you own the marketing content generated for your account, and you grant us the limited licence needed to operate the Service (to store it, process it, and publish it to the channels you direct). AI-generated output can be inaccurate, non-original, or unsuitable \u2014 it may resemble output provided to other users, and it is not guaranteed to be free of third-party rights. ",
    /* @__PURE__ */ jsxDEV("b", { children: "You are responsible for reviewing generated content before it is published" }),
    ", and you should not rely on it as legal, financial, medical, or other professional advice."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "5. Publishing on your behalf and your responsibility" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service can publish content to the channels you connect, either after your approval or automatically, according to the approval settings you choose. If you enable automatic publishing you are authorising the Service to post to those channels without a further manual step. ",
    /* @__PURE__ */ jsxDEV("b", { children: "You remain solely responsible for everything published from your account" }),
    ", including automatically published content, and for ensuring you hold the rights and permissions required for it. You can change the approval settings or disconnect a channel at any time."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "6. Fees, billing and refunds" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      "Paid plans are billed in advance for the subscription period shown at checkout. Current plans and limits are described on the ",
      /* @__PURE__ */ jsxDEV("a", { href: "/pricing", children: "pricing page" }),
      "."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: "Payments, where enabled, are processed by our third-party payment processor; we do not store full card details." }),
    /* @__PURE__ */ jsxDEV("li", { children: "Unless required by law or stated otherwise at purchase, fees are non-refundable and are exclusive of applicable taxes, which you are responsible for." }),
    /* @__PURE__ */ jsxDEV("li", { children: "We may change plans and prices on reasonable notice; changes take effect at your next renewal." }),
    /* @__PURE__ */ jsxDEV("li", { children: "Usage of AI generation, publishing and other metered features may be subject to the limits of your plan." })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "7. Disclaimers and limitation of liability" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service is provided ",
    /* @__PURE__ */ jsxDEV("b", { children: '"as is"' }),
    " and ",
    /* @__PURE__ */ jsxDEV("b", { children: '"as available"' }),
    ", without warranties of any kind to the fullest extent permitted by law, including any implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, error-free, or that generated content will meet your requirements."
  ] }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special, consequential, or exemplary damages, or for lost profits, revenue, goodwill, or data. Our total liability arising out of or relating to the Service is limited to the amount you paid us for the Service in the ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[LIABILITY CAP PERIOD]" }),
    " preceding the event giving rise to the claim. Some jurisdictions do not allow certain limitations, so some of the above may not apply to you."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "8. Termination" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "You may stop using the Service and delete your account at any time. We may suspend or terminate your access if you materially breach these Terms or use the Service in a way that risks harm to us, other customers, or third parties. On termination your right to use the Service ends; deletion of your data is governed by our",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    " and, where applicable, our",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
    ". Certain records (including an append-only audit trail) may be retained as described there."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "9. Governing law" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "These Terms are governed by the laws of ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    ", without regard to its conflict-of-laws rules, and the courts of ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    " have exclusive jurisdiction over any dispute, subject to any mandatory consumer-protection rights you have where you live."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "10. Changes to these Terms" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We may update these Terms from time to time. If we make a material change we will take reasonable steps to notify you (for example, in-app or by email). Your continued use of the Service after a change takes effect means you accept the updated Terms." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "11. Contact" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "Questions about these Terms: ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ", ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ",",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] }), "Terms");
var Privacy = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Privacy Policy", eyebrow: "Legal", desc: "What personal data the PUSH Marketing System collects, how it is used, and your rights.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "This Privacy Policy explains how ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " (",
    /* @__PURE__ */ jsxDEV("b", { children: "we" }),
    ", ",
    /* @__PURE__ */ jsxDEV("b", { children: "us" }),
    ") handles personal data in the PUSH Marketing System (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "Service" }),
    "). It is written to be accurate to what the Service actually does. Where we act as a processor of personal data on your behalf, our ",
    /* @__PURE__ */ jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
    " also applies."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "1. What we collect" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Account data" }),
      " \u2014 your email address, a hashed password, your account and team members' roles, and account/billing plan status."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Brand data" }),
      " \u2014 the brand information you provide or that is learned from a website URL you submit (voice, audience, offers, facts)."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Content" }),
      " \u2014 the marketing posts, images, campaigns and research you create or generate in the Service."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Metrics" }),
      " \u2014 performance figures (spend, revenue, followers, engagement) you enter or import to measure ROI."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Connected-platform credentials" }),
      " \u2014 access tokens for the channels you connect, stored ",
      /* @__PURE__ */ jsxDEV("b", { children: "encrypted" }),
      "; we record that a connection exists, not its secrets, in our logs."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Operational data" }),
      " \u2014 an append-only audit trail of actions taken in your account, session records, notifications, rate-limit counters, and sanitised error telemetry."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "2. How we use it" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We use this data to provide and operate the Service: to authenticate you, generate and publish content at your direction, calculate your ROI, send the notifications and digests you are entitled to, enforce plan limits, secure the platform, and support you. We do not sell your personal data, and we do not use it for third-party advertising." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "3. Sub-processors" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We rely on a small number of third parties to run the Service:" }),
  /* @__PURE__ */ jsxDEV("table", { children: [
    /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
      /* @__PURE__ */ jsxDEV("th", { children: "Sub-processor" }),
      /* @__PURE__ */ jsxDEV("th", { children: "Purpose" })
    ] }) }),
    /* @__PURE__ */ jsxDEV("tbody", { children: [
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("b", { children: "Cloudflare" }) }),
        /* @__PURE__ */ jsxDEV("td", { children: "Hosting, application runtime, database, object storage and key-value storage." })
      ] }),
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("b", { children: "Stripe" }) }),
        /* @__PURE__ */ jsxDEV("td", { children: "Payment processing for paid plans (used only where billing is enabled)." })
      ] }),
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("b", { children: "Resend" }) }),
        /* @__PURE__ */ jsxDEV("td", { children: "Transactional and digest email delivery (used only where email is enabled)." })
      ] }),
      /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("td", { children: [
          /* @__PURE__ */ jsxDEV("b", { children: "AI model provider" }),
          " (",
          /* @__PURE__ */ jsxDEV(Ph, { t: "[AI PROVIDER]" }),
          ")"
        ] }),
        /* @__PURE__ */ jsxDEV("td", { children: "Generating marketing text and images from your prompts and brand data." })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "Stripe, Resend and the AI provider are engaged only when the corresponding feature is configured \u2014 without them the Service degrades gracefully rather than sharing your data with them. The current list of sub-processors is maintained by ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "4. How long we keep it" }),
  /* @__PURE__ */ jsxDEV("p", { children: "Our retention posture reflects how the system is actually built:" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Audit trail" }),
      " \u2014 the audit log is ",
      /* @__PURE__ */ jsxDEV("b", { children: "append-only" }),
      " and retained indefinitely, because a compliance trail that the audited party can erase is not a trail. It records who did what, and may contain the email addresses of members involved in an action. See the note on erasure below."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Notifications" }),
      " \u2014 pruned automatically: read notifications after 30 days, unread after 90 days."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Generated media" }),
      " \u2014 deleted when the owning post, brand or account is deleted, with a weekly reconciliation sweep that removes orphaned files (never anything uploaded in the previous 24 hours)."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Account data and content" }),
      " \u2014 retained while your account is active and destroyed when you delete your account (see your rights below)."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Error telemetry" }),
      " \u2014 a small, ring-buffered set of the most recent sanitised errors, held only for operations and never containing credentials."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "5. Your rights" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Access and portability" }),
      " \u2014 an account owner can export the account's data as a single JSON file from the Service (a machine-readable copy of what we store), excluding secrets such as password hashes and connection credentials."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Erasure" }),
      " \u2014 you can delete your account, which destroys your account data, content and media. Because the audit trail is append-only, personal data inside it (such as an email address) is removed only through a manual, controlled procedure; contact us at ",
      /* @__PURE__ */ jsxDEV(Ph, { t: "[DPO CONTACT]" }),
      " to request this."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Rectification" }),
      " \u2014 you can correct account and brand information in the Service."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Objection and complaints" }),
      " \u2014 you may object to certain processing and, depending on where you live (for example under the EU/UK GDPR or the Saudi PDPL), lodge a complaint with your data-protection authority."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "6. International transfers" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service runs on globally distributed infrastructure, so your data may be processed in countries other than your own. Where personal data is transferred across borders we rely on the safeguards required by applicable law (for example standard contractual clauses or an adequacy decision). Details of the transfer mechanism are maintained by",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " for ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "7. Cookies" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "The Service uses a ",
    /* @__PURE__ */ jsxDEV("b", { children: "single strictly-necessary cookie" }),
    " \u2014 the session cookie that keeps you signed in. It sets no advertising cookies and runs no third-party tracking or analytics. A first-party record of your cookie acknowledgement may be stored in your browser's local storage so we do not show the notice repeatedly."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "8. Contact" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "Data-protection contact: ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[DPO CONTACT]" }),
    ". Controller: ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ",",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ", ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] }), "Privacy");
var Dpa = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(LegalDoc, { title: "Data Processing Addendum", eyebrow: "Legal", desc: "The data-processing terms between PUSH Marketing System and customers who are data controllers.", children: [
  /* @__PURE__ */ jsxDEV("p", { children: [
    "This Data Processing Addendum (the ",
    /* @__PURE__ */ jsxDEV("b", { children: "DPA" }),
    ") forms part of the agreement between",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " and a customer (",
    /* @__PURE__ */ jsxDEV("b", { children: "you" }),
    ") for the PUSH Marketing System, and applies where we process personal data on your behalf. It is a ",
    /* @__PURE__ */ jsxDEV("b", { children: "draft stub" }),
    " to be completed with counsel before it is offered to customers."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "1. Roles: controller and processor" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "For the personal data you upload or generate in the Service (including your brand's contacts and any personal data within your content), ",
    /* @__PURE__ */ jsxDEV("b", { children: "you are the data controller" }),
    " ",
    "and ",
    /* @__PURE__ */ jsxDEV("b", { children: "we are the data processor" }),
    ", processing that data only on your documented instructions \u2014 which the configured features of the Service constitute. For a limited set of data we determine ourselves (such as your account administrators' identities and our security and billing records), we act as an independent controller under our",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "2. Scope and nature of processing" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Subject matter" }),
      " \u2014 provision of the Service."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Duration" }),
      " \u2014 for the term of your subscription and any retention period set out below."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Nature and purpose" }),
      " \u2014 storing, generating, scheduling and publishing marketing content, and reporting on results, at your direction."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Categories of data subject" }),
      " \u2014 your team members and any individuals referenced in the content or brand data you provide."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Types of personal data" }),
      " \u2014 as described in the Privacy Policy (account data, brand data, content, metrics, connection credentials)."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "3. Security measures" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We maintain technical and organisational measures appropriate to the risk, including:" }),
  /* @__PURE__ */ jsxDEV("ul", { children: [
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Tenant isolation" }),
      " \u2014 every account's data is scoped to that account, and access is enforced on each request so one tenant cannot reach another's data or media."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Encryption of connection credentials" }),
      " \u2014 third-party channel tokens are stored encrypted; secrets are excluded from logs and exports."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Append-only audit trail" }),
      " \u2014 an immutable, database-enforced record of security-relevant actions."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Least-privilege roles" }),
      " \u2014 team access is governed by roles, and sensitive actions (data export, account deletion) are owner-gated."
    ] }),
    /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV("b", { children: "Sanitised error handling" }),
      " \u2014 errors are scrubbed of credentials before storage, and stack traces are never returned to callers."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "4. Sub-processors" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "You authorise us to engage the sub-processors listed in the",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    " (Cloudflare, and \u2014 where enabled \u2014 Stripe, Resend and the AI model provider). We will impose data-protection obligations on each sub-processor no less protective than this DPA, remain responsible for their performance, and give you notice of any intended change so you can object."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "5. Data-subject requests" }),
  /* @__PURE__ */ jsxDEV("p", { children: "Taking into account the nature of the processing, we will assist you in responding to requests from data subjects to exercise their rights (access, rectification, erasure, portability, restriction and objection), including through the Service's data-export and account-deletion features, and \u2014 for personal data held in the append-only audit trail \u2014 through the controlled manual procedure referenced in our Privacy Policy." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "6. Personal-data breach" }),
  /* @__PURE__ */ jsxDEV("p", { children: "We will notify you without undue delay after becoming aware of a personal-data breach affecting your data, and provide the information reasonably available to help you meet your own notification obligations." }),
  /* @__PURE__ */ jsxDEV("h2", { children: "7. Return and deletion" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "On termination, and at your choice, we will delete or return the personal data we process on your behalf, subject to the retention of the append-only audit trail and any retention required by law, as described in our Privacy Policy and",
    " ",
    /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms of Service" }),
    "."
  ] }),
  /* @__PURE__ */ jsxDEV("h2", { children: "8. Governing law and contact" }),
  /* @__PURE__ */ jsxDEV("p", { children: [
    "This DPA is governed by the laws of ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[JURISDICTION]" }),
    ". Data-protection contact:",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[DPO CONTACT]" }),
    " \xB7 ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ", ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ",",
    " ",
    /* @__PURE__ */ jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] }), "Dpa");
