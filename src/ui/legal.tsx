import { CONTACT_EMAIL, CREDIT_LINE, CREDIT_SERVICES, JURISDICTION, LEGAL_NAME, PARENT_NAME, PARENT_URL, PRODUCT_NAME, PRODUCT_TAGLINE, REGISTERED_ADDRESS } from "../brand/identity";
import { Mark, Wordmark } from "./design";
import { Layout } from "./layout";
import { COPY, LangSwitch, PATHS, type Locale, type MarketingPage } from "./landing-copy";

type PhProps = { t?: any };
type LegalDocProps = { title?: any; eyebrow?: any; desc?: any; children?: any };
type FooterProps = { compact?: any; locale?: Locale; page?: MarketingPage };

// src/ui/legal.tsx
/**
 * A legal-document value: the real one once configured, the bracket otherwise.
 *
 * The bracket is not decoration — it is the document telling a reader, and the
 * operator, that this clause is unfinished. Rendering an empty string instead
 * would hide that a Terms of Service names nobody.
 */
var FILLED = {
  "[COMPANY LEGAL NAME]": LEGAL_NAME,
  "[CONTACT EMAIL]": CONTACT_EMAIL,
  "[REGISTERED ADDRESS]": REGISTERED_ADDRESS,
  "[JURISDICTION]": JURISDICTION,
};
var Ph = ({ t }: PhProps) => {
  const filled = FILLED[t];
  return filled ? <span>{filled}</span> : <code class="lg-ph">{t}</code>;
};
/**
 * The footer is chrome, not a legal document: a value still unset (empty or a
 * "[BRACKET]") hides its row instead of showing the bracket to every visitor.
 * The documents keep the brackets, where they mark an unfinished clause.
 */
var footVal = (t: string): string => {
  const v = FILLED[t] || "";
  return v && !v.startsWith("[") ? v : "";
};
var LegalNav = () => <nav class="mk-nav">
  <div class="pm-wrap">
    <a class="pm-brand" href="/">
      <Mark />
      <Wordmark />
    </a>
    <div class="pm-row" style="gap:4px">
      <a class="btn btn-sm btn-quiet" href="/pricing">Pricing</a>
      <a class="btn btn-sm btn-quiet" href="/login">Log in</a>
      <a class="btn btn-sm btn-accent" href="/#start">Start free</a>
    </div>
  </div>
</nav>;
var DraftBanner = () => <div class="lg-draft" role="note">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h16.9a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
  <p>
    <b>{"DRAFT \u2014 template only. Not legal advice."}</b>
    {" This document is scaffolding for the operator to complete with qualified counsel. Review it with a qualified lawyer in the relevant jurisdiction before relying on it or publishing it. Every value shown in square brackets is a placeholder to be replaced."}
  </p>
</div>;
var LegalDoc = ({
  title,
  eyebrow,
  desc,
  children
}: LegalDocProps) => <Layout title={`${title} \u2014 ${PRODUCT_NAME}`} description={desc} wide chrome={<LegalNav />}>
  <div class="lg">
    <div class="pm-wrap">
      {/* No eyebrow: the title says what the page is. The prop stays for callers. */}
      <h1 class="pm-title">{title}</h1>
      <DraftBanner />
      <p class="lg-meta">
        {"Effective date: "}
        <Ph t="[EFFECTIVE DATE]" />
        {" \xB7 Party: "}
        <Ph t="[COMPANY LEGAL NAME]" />
        {" \xB7 Status: DRAFT"}
      </p>
      <div class="lg-doc">{children}</div>
    </div>
  </div>
  <Footer />
  <ConsentBanner />
</Layout>;
export var Footer = ({ compact, locale = "en", page = "home" }: FooterProps) => { const t = COPY[locale].footer, P = PATHS[locale]; return compact ? <footer class="pm-foot compact">
  <div class="pm-wrap">
    <div class="pm-foot-btm">
      <span>
        {"\xA9 "}
        <Ph t="[COMPANY LEGAL NAME]" />
        {` \u2014 ${PRODUCT_NAME}.`}
      </span>
      <div class="pm-foot-links">
        <a href="/terms">Terms</a>
        <a href="/privacy">Privacy</a>
        <a href="/dpa">DPA</a>
        <a href="/pricing">Pricing</a>
        <a href="/help">Help</a>
        {footVal("[CONTACT EMAIL]") ? <span><bdi>{footVal("[CONTACT EMAIL]")}</bdi></span> : null}
      </div>
    </div>
    <Endorsement />
  </div>
</footer> : <footer class="pm-foot">
  <div class="pm-wrap">
    <div class="pm-foot-top">
      <div class="pm-foot-brand">
        <span class="b">
          <Mark />
          <Wordmark />
        </span>
        <small>{t.tagline}</small>
      </div>
      <div class="pm-foot-nav">
        <div class="pm-foot-col">
          <span class="h">{t.product}</span>
          <a href={P.pricing}>{t.pricing}</a>
          <a href="/help">{t.help}</a>
          <a href={`${P.home}#start`}>{t.start}</a>
          <a href="/login">{t.login}</a>
        </div>
        <div class="pm-foot-col">
          <span class="h">{t.legal}</span>
          <a href="/terms">{t.terms}</a>
          <a href="/privacy">{t.privacy}</a>
          <a href="/dpa">{t.dpa}</a>
          <a href="/legal">{t.all}</a>
        </div>
        {footVal("[CONTACT EMAIL]") || footVal("[REGISTERED ADDRESS]") ? <div class="pm-foot-col">
          <span class="h">{t.contact}</span>
          {footVal("[CONTACT EMAIL]") ? <span><bdi>{footVal("[CONTACT EMAIL]")}</bdi></span> : null}
          {footVal("[REGISTERED ADDRESS]") ? <span>{footVal("[REGISTERED ADDRESS]")}</span> : null}
        </div> : null}
      </div>
    </div>
    <div class="pm-foot-btm">
      <span>
        {"\xA9 "}
        <bdi><Ph t="[COMPANY LEGAL NAME]" /></bdi>
        {t.rights}
      </span>
      {footVal("[JURISDICTION]") ? <span>
        {t.operated}
        <bdi>{footVal("[JURISDICTION]")}</bdi>
        {"."}
      </span> : null}
      <span class="pm-foot-links"><LangSwitch locale={locale} page={page} /></span>
    </div>
    <Endorsement />
  </div>
</footer>; };

/**
 * Who built it, and the group it belongs to.
 *
 * Last thing on the page, under the legal line: the product is the subject and
 * the group is the endorsement. The mark links out to PUSH Holding and ships in
 * both polarities, one for each theme (CSS in design.tsx picks).
 */
export var Endorsement = () => <div class="pm-endorse" lang="en" dir="ltr">
  <span>{CREDIT_LINE}</span>
  <a href={PARENT_URL} target="_blank" rel="noopener noreferrer" aria-label={`${PARENT_NAME} \u2014 opens in a new tab`}>
    <img src="/brand/push-holding.png" alt={PARENT_NAME} width="90" height="46" class="ph-light" />
    <img src="/brand/push-holding-white.png" alt={PARENT_NAME} width="90" height="46" class="ph-dark" />
  </a>
  <span class="svc">{"\u00B7 "}{CREDIT_SERVICES}</span>
</div>;
export var ConsentBanner = ({ locale = "en" }: { locale?: Locale }) => { const t = COPY[locale].consent; return <div id="pm-consent" class="pm-consent" role="region" aria-label={t.label} hidden>
  <div class="pm-consent-in">
    <p>
      <b>{t.h}</b>
      {t.body}
      {" "}
      <a href="/privacy">{t.link}</a>
      {"."}
    </p>
    <div class="acts"><button type="button" class="btn btn-sm btn-accent" data-consent-ack="">{t.ok}</button></div>
  </div>
</div>; };
export var LegalIndex = () => <LegalDoc title="Legal" eyebrow="Legal & compliance" desc={`${PRODUCT_NAME} \u2014 terms, privacy and data-processing documents.`}>
  <p>
    {`These documents govern your use of ${PRODUCT_NAME}. They are provided here as`}
    {" "}
    <b>drafts</b>
    {" for the operator to finalise with counsel before launch."}
  </p>
  <div class="lg-index">
    <a href="/terms">
      <strong>Terms of Service</strong>
      <span>
        {"The agreement to use the service \u2014 accounts, acceptable use, generated content, publishing, fees and liability."}
      </span>
    </a>
    <a href="/privacy">
      <strong>Privacy Policy</strong>
      <span>
        What personal data we collect, how we use it, who processes it, how long we keep it, and your rights.
      </span>
    </a>
    <a href="/dpa">
      <strong>Data Processing Addendum</strong>
      <span>
        {"For customers who are data controllers \u2014 roles, security, sub-processors and data-subject requests."}
      </span>
    </a>
  </div>
</LegalDoc>;
export var Terms = () => <LegalDoc title="Terms of Service" eyebrow="Legal" desc={`The terms governing your use of ${PRODUCT_NAME}.`}>
  <p>
    {"These Terms of Service (the "}
    <b>Terms</b>
    {") are a legal agreement between you and"}
    {" "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {" ("}
    <b>we</b>
    {", "}
    <b>us</b>
    {`), the operator of ${PRODUCT_NAME} (the `}
    <b>Service</b>
    {"). By creating an account or using the Service you agree to these Terms. If you do not agree, do not use the Service."}
  </p>
  <h2>1. The Service</h2>
  <p>
    The Service is a multi-tenant, software-as-a-service marketing platform. It uses artificial-intelligence models to help you produce marketing content (text and images) for one or more brands, schedule and publish that content to channels you connect, and report on the results. The Service is provided on a subscription basis under the plan you select.
  </p>
  <h2>2. Accounts and eligibility</h2>
  <ul>
    <li>You must be at least 18 years old and able to form a binding contract to use the Service.</li>
    <li>
      You are responsible for the accuracy of your account information and for all activity under your account and that of the members you invite.
    </li>
    <li>
      You are responsible for keeping your credentials confidential and for the roles you grant to team members.
    </li>
    <li>You must have the authority to bind the organisation on whose behalf you register.</li>
  </ul>
  <h2>3. Acceptable use</h2>
  <p>You agree not to use the Service to:</p>
  <ul>
    <li>break any applicable law or regulation, or infringe anyone's rights;</li>
    <li>
      generate or publish content that is unlawful, deceptive, harassing, hateful, or that you do not have the rights to use;
    </li>
    <li>impersonate any person or organisation, or misrepresent your affiliation;</li>
    <li>
      attempt to breach, probe, overload, or circumvent the security or rate limits of the Service, or access another tenant's data;
    </li>
    <li>
      violate the terms of any third-party channel you connect (for example a social platform's own rules).
    </li>
  </ul>
  <h2>4. AI-generated content and ownership</h2>
  <p>
    {"The Service produces content using AI models. As between you and us, you own the marketing content generated for your account, and you grant us the limited licence needed to operate the Service (to store it, process it, and publish it to the channels you direct). AI-generated output can be inaccurate, non-original, or unsuitable \u2014 it may resemble output provided to other users, and it is not guaranteed to be free of third-party rights. "}
    <b>You are responsible for reviewing generated content before it is published</b>
    {", and you should not rely on it as legal, financial, medical, or other professional advice."}
  </p>
  <h2>5. Publishing on your behalf and your responsibility</h2>
  <p>
    {"The Service can publish content to the channels you connect, either after your approval or automatically, according to the approval settings you choose. If you enable automatic publishing you are authorising the Service to post to those channels without a further manual step. "}
    <b>You remain solely responsible for everything published from your account</b>
    {", including automatically published content, and for ensuring you hold the rights and permissions required for it. You can change the approval settings or disconnect a channel at any time."}
  </p>
  <h2>6. Fees, billing and refunds</h2>
  <ul>
    <li>
      {"Paid plans are billed in advance for the subscription period shown at checkout. Current plans and limits are described on the "}
      <a href="/pricing">pricing page</a>
      {"."}
    </li>
    <li>
      Payments, where enabled, are processed by our third-party payment processor; we do not store full card details.
    </li>
    <li>
      {"Where checkout is run by Paddle, our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for those orders and handles customer service inquiries and returns for them."}
    </li>
    <li>
      Unless required by law or stated otherwise at purchase, fees are non-refundable and are exclusive of applicable taxes, which you are responsible for.
    </li>
    <li>We may change plans and prices on reasonable notice; changes take effect at your next renewal.</li>
    <li>
      Usage of AI generation, publishing and other metered features may be subject to the limits of your plan.
    </li>
  </ul>
  <h2>7. Disclaimers and limitation of liability</h2>
  <p>
    {"The Service is provided "}
    <b>{'"as is"'}</b>
    {" and "}
    <b>{'"as available"'}</b>
    {", without warranties of any kind to the fullest extent permitted by law, including any implied warranties of merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Service will be uninterrupted, error-free, or that generated content will meet your requirements."}
  </p>
  <p>
    {"To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special, consequential, or exemplary damages, or for lost profits, revenue, goodwill, or data. Our total liability arising out of or relating to the Service is limited to the amount you paid us for the Service in the "}
    <Ph t="[LIABILITY CAP PERIOD]" />
    {" preceding the event giving rise to the claim. Some jurisdictions do not allow certain limitations, so some of the above may not apply to you."}
  </p>
  <h2>8. Termination</h2>
  <p>
    {"You may stop using the Service and delete your account at any time. We may suspend or terminate your access if you materially breach these Terms or use the Service in a way that risks harm to us, other customers, or third parties. On termination your right to use the Service ends; deletion of your data is governed by our"}
    {" "}
    <a href="/privacy">Privacy Policy</a>
    {" and, where applicable, our"}
    {" "}
    <a href="/dpa">Data Processing Addendum</a>
    {". Certain records (including an append-only audit trail) may be retained as described there."}
  </p>
  <h2>9. Governing law</h2>
  <p>
    {"These Terms are governed by the laws of "}
    <Ph t="[JURISDICTION]" />
    {", without regard to its conflict-of-laws rules, and the courts of "}
    <Ph t="[JURISDICTION]" />
    {" have exclusive jurisdiction over any dispute, subject to any mandatory consumer-protection rights you have where you live."}
  </p>
  <h2>10. Changes to these Terms</h2>
  <p>
    We may update these Terms from time to time. If we make a material change we will take reasonable steps to notify you (for example, in-app or by email). Your continued use of the Service after a change takes effect means you accept the updated Terms.
  </p>
  <h2>11. Contact</h2>
  <p>
    {"Questions about these Terms: "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {", "}
    <Ph t="[REGISTERED ADDRESS]" />
    {","}
    {" "}
    <Ph t="[CONTACT EMAIL]" />
    {"."}
  </p>
</LegalDoc>;
export var Privacy = () => <LegalDoc title="Privacy Policy" eyebrow="Legal" desc={`What personal data ${PRODUCT_NAME} collects, how it is used, and your rights.`}>
  <p>
    {"This Privacy Policy explains how "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {" ("}
    <b>we</b>
    {", "}
    <b>us</b>
    {`) handles personal data in ${PRODUCT_NAME} (the `}
    <b>Service</b>
    {"). It is written to be accurate to what the Service actually does. Where we act as a processor of personal data on your behalf, our "}
    <a href="/dpa">Data Processing Addendum</a>
    {" also applies."}
  </p>
  <h2>1. What we collect</h2>
  <ul>
    <li>
      <b>Account data</b>
      {" \u2014 your email address, a hashed password, your account and team members' roles, and account/billing plan status."}
    </li>
    <li>
      <b>Brand data</b>
      {" \u2014 the brand information you provide or that is learned from a website URL you submit (voice, audience, offers, facts)."}
    </li>
    <li>
      <b>Content</b>
      {" \u2014 the marketing posts, images, campaigns and research you create or generate in the Service."}
    </li>
    <li>
      <b>Metrics</b>
      {" \u2014 performance figures (spend, revenue, followers, engagement) you enter or import to measure ROI."}
    </li>
    <li>
      <b>Connected-platform credentials</b>
      {" \u2014 access tokens for the channels you connect, stored "}
      <b>encrypted</b>
      {"; we record that a connection exists, not its secrets, in our logs."}
    </li>
    <li>
      <b>Operational data</b>
      {" \u2014 an append-only audit trail of actions taken in your account, session records, notifications, rate-limit counters, and sanitised error telemetry."}
    </li>
  </ul>
  <h2>2. How we use it</h2>
  <p>
    We use this data to provide and operate the Service: to authenticate you, generate and publish content at your direction, calculate your ROI, send the notifications and digests you are entitled to, enforce plan limits, secure the platform, and support you. We do not sell your personal data, and we do not use it for third-party advertising.
  </p>
  <h2>3. Sub-processors</h2>
  <p>We rely on a small number of third parties to run the Service:</p>
  <table>
    <thead>
      <tr>
        <th>Sub-processor</th>
        <th>Purpose</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><b>Cloudflare</b></td>
        <td>Hosting, application runtime, database, object storage and key-value storage.</td>
      </tr>
      <tr>
        <td><b>Stripe</b></td>
        <td>Payment processing for paid plans (used only where billing is enabled).</td>
      </tr>
      <tr>
        <td><b>Paddle</b></td>
        <td>Reseller and merchant of record for paid plans (used only where Paddle billing is enabled).</td>
      </tr>
      <tr>
        <td><b>Resend</b></td>
        <td>Transactional and digest email delivery (used only where email is enabled).</td>
      </tr>
      <tr>
        <td>
          <b>AI model provider</b>
          {" ("}
          <Ph t="[AI PROVIDER]" />
          {")"}
        </td>
        <td>Generating marketing text and images from your prompts and brand data.</td>
      </tr>
    </tbody>
  </table>
  <p>
    {"Stripe, Paddle, Resend and the AI provider are engaged only when the corresponding feature is configured \u2014 without them the Service degrades gracefully rather than sharing your data with them. The current list of sub-processors is maintained by "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {"."}
  </p>
  <h2>4. How long we keep it</h2>
  <p>Our retention posture reflects how the system is actually built:</p>
  <ul>
    <li>
      <b>Audit trail</b>
      {" \u2014 the audit log is "}
      <b>append-only</b>
      {" and retained indefinitely, because a compliance trail that the audited party can erase is not a trail. It records who did what, and may contain the email addresses of members involved in an action. See the note on erasure below."}
    </li>
    <li>
      <b>Notifications</b>
      {" \u2014 pruned automatically: read notifications after 30 days, unread after 90 days."}
    </li>
    <li>
      <b>Generated media</b>
      {" \u2014 deleted when the owning post, brand or account is deleted, with a weekly reconciliation sweep that removes orphaned files (never anything uploaded in the previous 24 hours)."}
    </li>
    <li>
      <b>Account data and content</b>
      {" \u2014 retained while your account is active and destroyed when you delete your account (see your rights below)."}
    </li>
    <li>
      <b>Error telemetry</b>
      {" \u2014 a small, ring-buffered set of the most recent sanitised errors, held only for operations and never containing credentials."}
    </li>
  </ul>
  <h2>5. Your rights</h2>
  <ul>
    <li>
      <b>Access and portability</b>
      {" \u2014 an account owner can export the account's data as a single JSON file from the Service (a machine-readable copy of what we store), excluding secrets such as password hashes and connection credentials."}
    </li>
    <li>
      <b>Erasure</b>
      {" \u2014 you can delete your account, which destroys your account data, content and media. Because the audit trail is append-only, personal data inside it (such as an email address) is removed only through a manual, controlled procedure; contact us at "}
      <Ph t="[DPO CONTACT]" />
      {" to request this."}
    </li>
    <li>
      <b>Rectification</b>
      {" \u2014 you can correct account and brand information in the Service."}
    </li>
    <li>
      <b>Objection and complaints</b>
      {" \u2014 you may object to certain processing and, depending on where you live (for example under the EU/UK GDPR or the Saudi PDPL), lodge a complaint with your data-protection authority."}
    </li>
  </ul>
  <h2>6. International transfers</h2>
  <p>
    {"The Service runs on globally distributed infrastructure, so your data may be processed in countries other than your own. Where personal data is transferred across borders we rely on the safeguards required by applicable law (for example standard contractual clauses or an adequacy decision). Details of the transfer mechanism are maintained by"}
    {" "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {" for "}
    <Ph t="[JURISDICTION]" />
    {"."}
  </p>
  <h2>7. Cookies</h2>
  <p>
    {"The Service uses a "}
    <b>single strictly-necessary cookie</b>
    {" \u2014 the session cookie that keeps you signed in. It sets no advertising cookies and runs no third-party tracking or analytics. A first-party record of your cookie acknowledgement may be stored in your browser's local storage so we do not show the notice repeatedly."}
  </p>
  <h2>8. Contact</h2>
  <p>
    {"Data-protection contact: "}
    <Ph t="[DPO CONTACT]" />
    {". Controller: "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {","}
    {" "}
    <Ph t="[REGISTERED ADDRESS]" />
    {", "}
    <Ph t="[CONTACT EMAIL]" />
    {"."}
  </p>
</LegalDoc>;
export var Dpa = () => <LegalDoc title="Data Processing Addendum" eyebrow="Legal" desc={`The data-processing terms between ${PRODUCT_NAME} and customers who are data controllers.`}>
  <p>
    {"This Data Processing Addendum (the "}
    <b>DPA</b>
    {") forms part of the agreement between"}
    {" "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {" and a customer ("}
    <b>you</b>
    {`) for ${PRODUCT_NAME}, and applies where we process personal data on your behalf. It is a `}
    <b>draft stub</b>
    {" to be completed with counsel before it is offered to customers."}
  </p>
  <h2>1. Roles: controller and processor</h2>
  <p>
    {"For the personal data you upload or generate in the Service (including your brand's contacts and any personal data within your content), "}
    <b>you are the data controller</b>
    {" "}
    {"and "}
    <b>we are the data processor</b>
    {", processing that data only on your documented instructions \u2014 which the configured features of the Service constitute. For a limited set of data we determine ourselves (such as your account administrators' identities and our security and billing records), we act as an independent controller under our"}
    {" "}
    <a href="/privacy">Privacy Policy</a>
    {"."}
  </p>
  <h2>2. Scope and nature of processing</h2>
  <ul>
    <li>
      <b>Subject matter</b>
      {" \u2014 provision of the Service."}
    </li>
    <li>
      <b>Duration</b>
      {" \u2014 for the term of your subscription and any retention period set out below."}
    </li>
    <li>
      <b>Nature and purpose</b>
      {" \u2014 storing, generating, scheduling and publishing marketing content, and reporting on results, at your direction."}
    </li>
    <li>
      <b>Categories of data subject</b>
      {" \u2014 your team members and any individuals referenced in the content or brand data you provide."}
    </li>
    <li>
      <b>Types of personal data</b>
      {" \u2014 as described in the Privacy Policy (account data, brand data, content, metrics, connection credentials)."}
    </li>
  </ul>
  <h2>3. Security measures</h2>
  <p>We maintain technical and organisational measures appropriate to the risk, including:</p>
  <ul>
    <li>
      <b>Tenant isolation</b>
      {" \u2014 every account's data is scoped to that account, and access is enforced on each request so one tenant cannot reach another's data or media."}
    </li>
    <li>
      <b>Encryption of connection credentials</b>
      {" \u2014 third-party channel tokens are stored encrypted; secrets are excluded from logs and exports."}
    </li>
    <li>
      <b>Append-only audit trail</b>
      {" \u2014 an immutable, database-enforced record of security-relevant actions."}
    </li>
    <li>
      <b>Least-privilege roles</b>
      {" \u2014 team access is governed by roles, and sensitive actions (data export, account deletion) are owner-gated."}
    </li>
    <li>
      <b>Sanitised error handling</b>
      {" \u2014 errors are scrubbed of credentials before storage, and stack traces are never returned to callers."}
    </li>
  </ul>
  <h2>4. Sub-processors</h2>
  <p>
    {"You authorise us to engage the sub-processors listed in the"}
    {" "}
    <a href="/privacy">Privacy Policy</a>
    {" (Cloudflare, and \u2014 where enabled \u2014 Stripe or Paddle, Resend and the AI model provider). We will impose data-protection obligations on each sub-processor no less protective than this DPA, remain responsible for their performance, and give you notice of any intended change so you can object."}
  </p>
  <h2>5. Data-subject requests</h2>
  <p>
    {"Taking into account the nature of the processing, we will assist you in responding to requests from data subjects to exercise their rights (access, rectification, erasure, portability, restriction and objection), including through the Service's data-export and account-deletion features, and \u2014 for personal data held in the append-only audit trail \u2014 through the controlled manual procedure referenced in our Privacy Policy."}
  </p>
  <h2>6. Personal-data breach</h2>
  <p>
    We will notify you without undue delay after becoming aware of a personal-data breach affecting your data, and provide the information reasonably available to help you meet your own notification obligations.
  </p>
  <h2>7. Return and deletion</h2>
  <p>
    {"On termination, and at your choice, we will delete or return the personal data we process on your behalf, subject to the retention of the append-only audit trail and any retention required by law, as described in our Privacy Policy and"}
    {" "}
    <a href="/terms">Terms of Service</a>
    {"."}
  </p>
  <h2>8. Governing law and contact</h2>
  <p>
    {"This DPA is governed by the laws of "}
    <Ph t="[JURISDICTION]" />
    {". Data-protection contact:"}
    {" "}
    <Ph t="[DPO CONTACT]" />
    {" \xB7 "}
    <Ph t="[COMPANY LEGAL NAME]" />
    {", "}
    <Ph t="[REGISTERED ADDRESS]" />
    {","}
    {" "}
    <Ph t="[CONTACT EMAIL]" />
    {"."}
  </p>
</LegalDoc>;
