import { jsxDEV } from "hono/jsx/jsx-dev-runtime";
import { Layout } from "./layout";

// src/ui/legal.tsx
var Ph = ({ t }) => jsxDEV("code", { class: "lg-ph", children: t });
var LegalNav = () => jsxDEV("nav", { class: "mk-nav", children: jsxDEV("div", { class: "pm-wrap", children: [
  jsxDEV("a", { class: "pm-brand", href: "/", children: [
    jsxDEV("span", { class: "pm-mark", children: "P" }),
    "PUSH ",
    jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
  ] }),
  jsxDEV("div", { class: "pm-row", style: "gap:4px", children: [
    jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/pricing", children: "Pricing" }),
    jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/login", children: "Log in" }),
    jsxDEV("a", { class: "btn btn-sm btn-accent", href: "/#start", children: "Start free" })
  ] })
] }) });
var DraftBanner = () => jsxDEV("div", { class: "lg-draft", role: "note", children: [
  jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", children: [
    jsxDEV("path", { d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h16.9a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" }),
    jsxDEV("path", { d: "M12 9v4" }),
    jsxDEV("path", { d: "M12 17h.01" })
  ] }),
  jsxDEV("p", { children: [
    jsxDEV("b", { children: "DRAFT \u2014 template only. Not legal advice." }),
    " This document is scaffolding for the operator to complete with qualified counsel. Review it with a qualified lawyer in the relevant jurisdiction before relying on it or publishing it. Every value shown in square brackets is a placeholder to be replaced."
  ] })
] });
var LegalDoc = ({
  title,
  eyebrow,
  desc,
  children
}) => jsxDEV(Layout, { title: `${title} \u2014 PUSH Marketing System`, description: desc, wide: true, chrome: jsxDEV(LegalNav, {}), children: [
  jsxDEV("div", { class: "lg", children: jsxDEV("div", { class: "pm-wrap", children: [
    jsxDEV("span", { class: "pm-eyebrow", children: eyebrow }),
    jsxDEV("h1", { class: "pm-title", children: title }),
    jsxDEV(DraftBanner, {}),
    jsxDEV("p", { class: "lg-meta", children: [
      "Effective date: ",
      jsxDEV(Ph, { t: "[EFFECTIVE DATE]" }),
      " \xB7 Party: ",
      jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
      " \xB7 Status: DRAFT"
    ] }),
    jsxDEV("div", { class: "lg-doc", children })
  ] }) }),
  jsxDEV(Footer, {}),
  jsxDEV(ConsentBanner, {})
] });
export var Footer = ({ compact }) => compact ? jsxDEV("footer", { class: "pm-foot compact", children: jsxDEV("div", { class: "pm-wrap", children: jsxDEV("div", { class: "pm-foot-btm", children: [
  jsxDEV("span", { children: [
    "\xA9 ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " \u2014 PUSH Marketing System."
  ] }),
  jsxDEV("div", { class: "pm-foot-links", children: [
    jsxDEV("a", { href: "/terms", children: "Terms" }),
    jsxDEV("a", { href: "/privacy", children: "Privacy" }),
    jsxDEV("a", { href: "/dpa", children: "DPA" }),
    jsxDEV("a", { href: "/pricing", children: "Pricing" }),
    jsxDEV("span", { children: jsxDEV(Ph, { t: "[CONTACT EMAIL]" }) })
  ] })
] }) }) }) : jsxDEV("footer", { class: "pm-foot", children: jsxDEV("div", { class: "pm-wrap", children: [
  jsxDEV("div", { class: "pm-foot-top", children: [
    jsxDEV("div", { class: "pm-foot-brand", children: [
      jsxDEV("span", { class: "b", children: [
        jsxDEV("span", { class: "pm-mark", children: "P" }),
        "PUSH ",
        jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
      ] }),
      jsxDEV("small", { children: "Your marketing department, as software." })
    ] }),
    jsxDEV("div", { class: "pm-foot-nav", children: [
      jsxDEV("div", { class: "pm-foot-col", children: [
        jsxDEV("span", { class: "h", children: "Product" }),
        jsxDEV("a", { href: "/pricing", children: "Pricing" }),
        jsxDEV("a", { href: "/#start", children: "Start free" }),
        jsxDEV("a", { href: "/login", children: "Log in" })
      ] }),
      jsxDEV("div", { class: "pm-foot-col", children: [
        jsxDEV("span", { class: "h", children: "Legal" }),
        jsxDEV("a", { href: "/terms", children: "Terms of Service" }),
        jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
        jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
        jsxDEV("a", { href: "/legal", children: "All legal documents" })
      ] }),
      jsxDEV("div", { class: "pm-foot-col", children: [
        jsxDEV("span", { class: "h", children: "Contact" }),
        jsxDEV("span", { children: jsxDEV(Ph, { t: "[CONTACT EMAIL]" }) }),
        jsxDEV("span", { children: jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }) })
      ] })
    ] })
  ] }),
  jsxDEV("div", { class: "pm-foot-btm", children: [
    jsxDEV("span", { children: [
      "\xA9 ",
      jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
      ". All rights reserved."
    ] }),
    jsxDEV("span", { children: [
      "Operated from ",
      jsxDEV(Ph, { t: "[JURISDICTION]" }),
      "."
    ] })
  ] })
] }) });
export var ConsentBanner = () => jsxDEV("div", { id: "pm-consent", class: "pm-consent", role: "region", "aria-label": "Cookie notice", hidden: true, children: jsxDEV("div", { class: "pm-consent-in", children: [
  jsxDEV("p", { children: [
    jsxDEV("b", { children: "Cookies." }),
    " We use a single strictly-necessary cookie to keep you signed in. We run no advertising cookies, no third-party tracking, and no analytics.",
    " ",
    jsxDEV("a", { href: "/privacy", children: "Read our Privacy Policy" }),
    "."
  ] }),
  jsxDEV("div", { class: "acts", children: jsxDEV("button", { type: "button", class: "btn btn-sm btn-accent", "data-consent-ack": "", children: "Got it" }) })
] }) });
export var LegalIndex = () => jsxDEV(LegalDoc, { title: "Legal", eyebrow: "Legal & compliance", desc: "PUSH Marketing System \u2014 terms, privacy and data-processing documents.", children: [
  jsxDEV("p", { children: [
    "These documents govern your use of the PUSH Marketing System. They are provided here as",
    " ",
    jsxDEV("b", { children: "drafts" }),
    " for the operator to finalise with counsel before launch."
  ] }),
  jsxDEV("div", { class: "lg-index", children: [
    jsxDEV("a", { href: "/terms", children: [
      jsxDEV("strong", { children: "Terms of Service" }),
      jsxDEV("span", { children: "The agreement to use the service \u2014 accounts, acceptable use, generated content, publishing, fees and liability." })
    ] }),
    jsxDEV("a", { href: "/privacy", children: [
      jsxDEV("strong", { children: "Privacy Policy" }),
      jsxDEV("span", { children: "What personal data we collect, how we use it, who processes it, how long we keep it, and your rights." })
    ] }),
    jsxDEV("a", { href: "/dpa", children: [
      jsxDEV("strong", { children: "Data Processing Addendum" }),
      jsxDEV("span", { children: "For customers who are data controllers \u2014 roles, security, sub-processors and data-subject requests." })
    ] })
  ] })
] });
export var Terms = () => jsxDEV(LegalDoc, { title: "Terms of Service", eyebrow: "Legal", desc: "The terms governing your use of the PUSH Marketing System.", children: [
  jsxDEV("p", { children: [
    "These Terms of Service (the ",
    jsxDEV("b", { children: "Terms" }),
    ") are a legal agreement between you and",
    " ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " (",
    jsxDEV("b", { children: "we" }),
    ", ",
    jsxDEV("b", { children: "us" }),
    "), the operator of the PUSH Marketing System (the ",
    jsxDEV("b", { children: "Service" }),
    "). By creating an account or using the Service you agree to these Terms. If you do not agree, do not use the Service."
  ] }),
  jsxDEV("h2", { children: "1. The Service" }),
  jsxDEV("p", { children: "The Service is a multi-tenant, software-as-a-service marketing platform. It uses artificial-intelligence models to help you produce marketing content (text and images) for one or more brands, schedule and publish that content to channels you connect, and report on the results. The Service is provided on a subscription basis under the plan you select." }),
  jsxDEV("h2", { children: "2. Accounts and eligibility" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: "You must be at least 18 years old and able to form a binding contract to use the Service." }),
    jsxDEV("li", { children: "You are responsible for the accuracy of your account information and for all activity under your account and that of the members you invite." }),
    jsxDEV("li", { children: "You are responsible for keeping your credentials confidential and for the roles you grant to team members." }),
    jsxDEV("li", { children: "You must have the authority to bind the organisation on whose behalf you register." })
  ] }),
  jsxDEV("h2", { children: "3. Acceptable use" }),
  jsxDEV("p", { children: "You agree not to use the Service to:" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: "break any applicable law or regulation, or infringe anyone's rights;" }),
    jsxDEV("li", { children: "generate or publish content that is unlawful, deceptive, harassing, hateful, or that you do not have the rights to use;" }),
    jsxDEV("li", { children: "impersonate any person or organisation, or misrepresent your affiliation;" }),
    jsxDEV("li", { children: "attempt to breach, probe, overload, or circumvent the security or rate limits of the Service, or access another tenant's data;" }),
    jsxDEV("li", { children: "violate the terms of any third-party channel you connect (for example a social platform's own rules)." })
  ] }),
  jsxDEV("h2", { children: "4. AI-generated content and ownership" }),
  jsxDEV("p", { children: [
    "The Service produces content using AI models. As between you and us, you own the marketing content generated for your account, and you grant us the limited licence needed to operate the Service (to store it, process it, and publish it to the channels you direct). AI-generated output can be inaccurate, non-original, or unsuitable \u2014 it may resemble output provided to other users, and it is not guaranteed to be free of third-party rights. ",
    jsxDEV("b", { children: "You are responsible for reviewing generated content before it is published" }),
    ", and you should not rely on it as legal, financial, medical, or other professional advice."
  ] }),
  jsxDEV("h2", { children: "5. Publishing on your behalf and your responsibility" }),
  jsxDEV("p", { children: [
    "The Service can publish content to the channels you connect, either after your approval or automatically, according to the approval settings you choose. If you enable automatic publishing you are authorising the Service to post to those channels without a further manual step. ",
    jsxDEV("b", { children: "You remain solely responsible for everything published from your account" }),
    ", including automatically published content, and for ensuring you hold the rights and permissions required for it. You can change the approval settings or disconnect a channel at any time."
  ] }),
  jsxDEV("h2", { children: "6. Fees, billing and refunds" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: [
      "Paid plans are billed in advance for the subscription period shown at checkout. Current plans and limits are described on the ",
      jsxDEV("a", { href: "/pricing", children: "pricing page" }),
      "."
    ] }),
    jsxDEV("li", { children: "Payments, where enabled, are processed by our third-party payment processor; we do not store full card details." }),
    jsxDEV("li", { children: "Unless required by law or stated otherwise at purchase, fees are non-refundable and are exclusive of applicable taxes, which you are responsible for." }),
    jsxDEV("li", { children: "We may change plans and prices on reasonable notice; changes take effect at your next renewal." }),
    jsxDEV("li", { children: "Usage of AI generation, publishing and other metered features may be subject to the limits of your plan." })
  ] }),
  jsxDEV("h2", { children: "7. Disclaimers and limitation of liability" }),
  jsxDEV("p", { children: [
    "The Service is provided ",
    jsxDEV("b", { children: '"as is"' }),
    " and ",
    jsxDEV("b", { children: '"as available"' }),
    ", without warranties of any kind to the fullest extent permitted by law, including any implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, error-free, or that generated content will meet your requirements."
  ] }),
  jsxDEV("p", { children: [
    "To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special, consequential, or exemplary damages, or for lost profits, revenue, goodwill, or data. Our total liability arising out of or relating to the Service is limited to the amount you paid us for the Service in the ",
    jsxDEV(Ph, { t: "[LIABILITY CAP PERIOD]" }),
    " preceding the event giving rise to the claim. Some jurisdictions do not allow certain limitations, so some of the above may not apply to you."
  ] }),
  jsxDEV("h2", { children: "8. Termination" }),
  jsxDEV("p", { children: [
    "You may stop using the Service and delete your account at any time. We may suspend or terminate your access if you materially breach these Terms or use the Service in a way that risks harm to us, other customers, or third parties. On termination your right to use the Service ends; deletion of your data is governed by our",
    " ",
    jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    " and, where applicable, our",
    " ",
    jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
    ". Certain records (including an append-only audit trail) may be retained as described there."
  ] }),
  jsxDEV("h2", { children: "9. Governing law" }),
  jsxDEV("p", { children: [
    "These Terms are governed by the laws of ",
    jsxDEV(Ph, { t: "[JURISDICTION]" }),
    ", without regard to its conflict-of-laws rules, and the courts of ",
    jsxDEV(Ph, { t: "[JURISDICTION]" }),
    " have exclusive jurisdiction over any dispute, subject to any mandatory consumer-protection rights you have where you live."
  ] }),
  jsxDEV("h2", { children: "10. Changes to these Terms" }),
  jsxDEV("p", { children: "We may update these Terms from time to time. If we make a material change we will take reasonable steps to notify you (for example, in-app or by email). Your continued use of the Service after a change takes effect means you accept the updated Terms." }),
  jsxDEV("h2", { children: "11. Contact" }),
  jsxDEV("p", { children: [
    "Questions about these Terms: ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ", ",
    jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ",",
    " ",
    jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] });
export var Privacy = () => jsxDEV(LegalDoc, { title: "Privacy Policy", eyebrow: "Legal", desc: "What personal data the PUSH Marketing System collects, how it is used, and your rights.", children: [
  jsxDEV("p", { children: [
    "This Privacy Policy explains how ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " (",
    jsxDEV("b", { children: "we" }),
    ", ",
    jsxDEV("b", { children: "us" }),
    ") handles personal data in the PUSH Marketing System (the ",
    jsxDEV("b", { children: "Service" }),
    "). It is written to be accurate to what the Service actually does. Where we act as a processor of personal data on your behalf, our ",
    jsxDEV("a", { href: "/dpa", children: "Data Processing Addendum" }),
    " also applies."
  ] }),
  jsxDEV("h2", { children: "1. What we collect" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Account data" }),
      " \u2014 your email address, a hashed password, your account and team members' roles, and account/billing plan status."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Brand data" }),
      " \u2014 the brand information you provide or that is learned from a website URL you submit (voice, audience, offers, facts)."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Content" }),
      " \u2014 the marketing posts, images, campaigns and research you create or generate in the Service."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Metrics" }),
      " \u2014 performance figures (spend, revenue, followers, engagement) you enter or import to measure ROI."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Connected-platform credentials" }),
      " \u2014 access tokens for the channels you connect, stored ",
      jsxDEV("b", { children: "encrypted" }),
      "; we record that a connection exists, not its secrets, in our logs."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Operational data" }),
      " \u2014 an append-only audit trail of actions taken in your account, session records, notifications, rate-limit counters, and sanitised error telemetry."
    ] })
  ] }),
  jsxDEV("h2", { children: "2. How we use it" }),
  jsxDEV("p", { children: "We use this data to provide and operate the Service: to authenticate you, generate and publish content at your direction, calculate your ROI, send the notifications and digests you are entitled to, enforce plan limits, secure the platform, and support you. We do not sell your personal data, and we do not use it for third-party advertising." }),
  jsxDEV("h2", { children: "3. Sub-processors" }),
  jsxDEV("p", { children: "We rely on a small number of third parties to run the Service:" }),
  jsxDEV("table", { children: [
    jsxDEV("thead", { children: jsxDEV("tr", { children: [
      jsxDEV("th", { children: "Sub-processor" }),
      jsxDEV("th", { children: "Purpose" })
    ] }) }),
    jsxDEV("tbody", { children: [
      jsxDEV("tr", { children: [
        jsxDEV("td", { children: jsxDEV("b", { children: "Cloudflare" }) }),
        jsxDEV("td", { children: "Hosting, application runtime, database, object storage and key-value storage." })
      ] }),
      jsxDEV("tr", { children: [
        jsxDEV("td", { children: jsxDEV("b", { children: "Stripe" }) }),
        jsxDEV("td", { children: "Payment processing for paid plans (used only where billing is enabled)." })
      ] }),
      jsxDEV("tr", { children: [
        jsxDEV("td", { children: jsxDEV("b", { children: "Resend" }) }),
        jsxDEV("td", { children: "Transactional and digest email delivery (used only where email is enabled)." })
      ] }),
      jsxDEV("tr", { children: [
        jsxDEV("td", { children: [
          jsxDEV("b", { children: "AI model provider" }),
          " (",
          jsxDEV(Ph, { t: "[AI PROVIDER]" }),
          ")"
        ] }),
        jsxDEV("td", { children: "Generating marketing text and images from your prompts and brand data." })
      ] })
    ] })
  ] }),
  jsxDEV("p", { children: [
    "Stripe, Resend and the AI provider are engaged only when the corresponding feature is configured \u2014 without them the Service degrades gracefully rather than sharing your data with them. The current list of sub-processors is maintained by ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    "."
  ] }),
  jsxDEV("h2", { children: "4. How long we keep it" }),
  jsxDEV("p", { children: "Our retention posture reflects how the system is actually built:" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Audit trail" }),
      " \u2014 the audit log is ",
      jsxDEV("b", { children: "append-only" }),
      " and retained indefinitely, because a compliance trail that the audited party can erase is not a trail. It records who did what, and may contain the email addresses of members involved in an action. See the note on erasure below."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Notifications" }),
      " \u2014 pruned automatically: read notifications after 30 days, unread after 90 days."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Generated media" }),
      " \u2014 deleted when the owning post, brand or account is deleted, with a weekly reconciliation sweep that removes orphaned files (never anything uploaded in the previous 24 hours)."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Account data and content" }),
      " \u2014 retained while your account is active and destroyed when you delete your account (see your rights below)."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Error telemetry" }),
      " \u2014 a small, ring-buffered set of the most recent sanitised errors, held only for operations and never containing credentials."
    ] })
  ] }),
  jsxDEV("h2", { children: "5. Your rights" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Access and portability" }),
      " \u2014 an account owner can export the account's data as a single JSON file from the Service (a machine-readable copy of what we store), excluding secrets such as password hashes and connection credentials."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Erasure" }),
      " \u2014 you can delete your account, which destroys your account data, content and media. Because the audit trail is append-only, personal data inside it (such as an email address) is removed only through a manual, controlled procedure; contact us at ",
      jsxDEV(Ph, { t: "[DPO CONTACT]" }),
      " to request this."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Rectification" }),
      " \u2014 you can correct account and brand information in the Service."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Objection and complaints" }),
      " \u2014 you may object to certain processing and, depending on where you live (for example under the EU/UK GDPR or the Saudi PDPL), lodge a complaint with your data-protection authority."
    ] })
  ] }),
  jsxDEV("h2", { children: "6. International transfers" }),
  jsxDEV("p", { children: [
    "The Service runs on globally distributed infrastructure, so your data may be processed in countries other than your own. Where personal data is transferred across borders we rely on the safeguards required by applicable law (for example standard contractual clauses or an adequacy decision). Details of the transfer mechanism are maintained by",
    " ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " for ",
    jsxDEV(Ph, { t: "[JURISDICTION]" }),
    "."
  ] }),
  jsxDEV("h2", { children: "7. Cookies" }),
  jsxDEV("p", { children: [
    "The Service uses a ",
    jsxDEV("b", { children: "single strictly-necessary cookie" }),
    " \u2014 the session cookie that keeps you signed in. It sets no advertising cookies and runs no third-party tracking or analytics. A first-party record of your cookie acknowledgement may be stored in your browser's local storage so we do not show the notice repeatedly."
  ] }),
  jsxDEV("h2", { children: "8. Contact" }),
  jsxDEV("p", { children: [
    "Data-protection contact: ",
    jsxDEV(Ph, { t: "[DPO CONTACT]" }),
    ". Controller: ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ",",
    " ",
    jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ", ",
    jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] });
export var Dpa = () => jsxDEV(LegalDoc, { title: "Data Processing Addendum", eyebrow: "Legal", desc: "The data-processing terms between PUSH Marketing System and customers who are data controllers.", children: [
  jsxDEV("p", { children: [
    "This Data Processing Addendum (the ",
    jsxDEV("b", { children: "DPA" }),
    ") forms part of the agreement between",
    " ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    " and a customer (",
    jsxDEV("b", { children: "you" }),
    ") for the PUSH Marketing System, and applies where we process personal data on your behalf. It is a ",
    jsxDEV("b", { children: "draft stub" }),
    " to be completed with counsel before it is offered to customers."
  ] }),
  jsxDEV("h2", { children: "1. Roles: controller and processor" }),
  jsxDEV("p", { children: [
    "For the personal data you upload or generate in the Service (including your brand's contacts and any personal data within your content), ",
    jsxDEV("b", { children: "you are the data controller" }),
    " ",
    "and ",
    jsxDEV("b", { children: "we are the data processor" }),
    ", processing that data only on your documented instructions \u2014 which the configured features of the Service constitute. For a limited set of data we determine ourselves (such as your account administrators' identities and our security and billing records), we act as an independent controller under our",
    " ",
    jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    "."
  ] }),
  jsxDEV("h2", { children: "2. Scope and nature of processing" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Subject matter" }),
      " \u2014 provision of the Service."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Duration" }),
      " \u2014 for the term of your subscription and any retention period set out below."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Nature and purpose" }),
      " \u2014 storing, generating, scheduling and publishing marketing content, and reporting on results, at your direction."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Categories of data subject" }),
      " \u2014 your team members and any individuals referenced in the content or brand data you provide."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Types of personal data" }),
      " \u2014 as described in the Privacy Policy (account data, brand data, content, metrics, connection credentials)."
    ] })
  ] }),
  jsxDEV("h2", { children: "3. Security measures" }),
  jsxDEV("p", { children: "We maintain technical and organisational measures appropriate to the risk, including:" }),
  jsxDEV("ul", { children: [
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Tenant isolation" }),
      " \u2014 every account's data is scoped to that account, and access is enforced on each request so one tenant cannot reach another's data or media."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Encryption of connection credentials" }),
      " \u2014 third-party channel tokens are stored encrypted; secrets are excluded from logs and exports."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Append-only audit trail" }),
      " \u2014 an immutable, database-enforced record of security-relevant actions."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Least-privilege roles" }),
      " \u2014 team access is governed by roles, and sensitive actions (data export, account deletion) are owner-gated."
    ] }),
    jsxDEV("li", { children: [
      jsxDEV("b", { children: "Sanitised error handling" }),
      " \u2014 errors are scrubbed of credentials before storage, and stack traces are never returned to callers."
    ] })
  ] }),
  jsxDEV("h2", { children: "4. Sub-processors" }),
  jsxDEV("p", { children: [
    "You authorise us to engage the sub-processors listed in the",
    " ",
    jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
    " (Cloudflare, and \u2014 where enabled \u2014 Stripe, Resend and the AI model provider). We will impose data-protection obligations on each sub-processor no less protective than this DPA, remain responsible for their performance, and give you notice of any intended change so you can object."
  ] }),
  jsxDEV("h2", { children: "5. Data-subject requests" }),
  jsxDEV("p", { children: "Taking into account the nature of the processing, we will assist you in responding to requests from data subjects to exercise their rights (access, rectification, erasure, portability, restriction and objection), including through the Service's data-export and account-deletion features, and \u2014 for personal data held in the append-only audit trail \u2014 through the controlled manual procedure referenced in our Privacy Policy." }),
  jsxDEV("h2", { children: "6. Personal-data breach" }),
  jsxDEV("p", { children: "We will notify you without undue delay after becoming aware of a personal-data breach affecting your data, and provide the information reasonably available to help you meet your own notification obligations." }),
  jsxDEV("h2", { children: "7. Return and deletion" }),
  jsxDEV("p", { children: [
    "On termination, and at your choice, we will delete or return the personal data we process on your behalf, subject to the retention of the append-only audit trail and any retention required by law, as described in our Privacy Policy and",
    " ",
    jsxDEV("a", { href: "/terms", children: "Terms of Service" }),
    "."
  ] }),
  jsxDEV("h2", { children: "8. Governing law and contact" }),
  jsxDEV("p", { children: [
    "This DPA is governed by the laws of ",
    jsxDEV(Ph, { t: "[JURISDICTION]" }),
    ". Data-protection contact:",
    " ",
    jsxDEV(Ph, { t: "[DPO CONTACT]" }),
    " \xB7 ",
    jsxDEV(Ph, { t: "[COMPANY LEGAL NAME]" }),
    ", ",
    jsxDEV(Ph, { t: "[REGISTERED ADDRESS]" }),
    ",",
    " ",
    jsxDEV(Ph, { t: "[CONTACT EMAIL]" }),
    "."
  ] })
] });
