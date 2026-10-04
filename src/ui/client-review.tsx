import { Layout } from "./layout";
import { Mark } from "./design";
import { PRODUCT_NAME } from "../brand/identity";
import { platformName } from "../email/templates";
import { brandPalette } from "./brand-accent";

// The page a client opens from a review link (/c/<token>). No app chrome, no
// login: the posts waiting for sign-off, and a way to answer each one. The
// answer only tells the team; the team still approves and publishes in mrkd.
// Plain forms, so it works with no script; the script only remembers a name.
var AR = /[؀-ۿ]/;
var lang = (s: string) => (AR.test(s) ? "ar" : undefined);
var CR_CSS = `
.cr{max-width:680px;margin:0 auto;padding:clamp(24px,6vw,48px) 16px 40px}
.cr .who{font-size:14px;font-weight:600;color:var(--ink-2);margin:0 0 6px;overflow-wrap:anywhere}
.cr h1{font-size:clamp(26px,5.5vw,34px);line-height:1.08;letter-spacing:-.03em;margin:0 0 8px}
.cr .sub{color:var(--ink-3);margin:0 0 26px;font-size:15px;line-height:1.5}
.cr-post{background:var(--glass-solid);border-radius:16px;padding:18px;margin:0 0 16px;box-shadow:var(--shadow-1),inset 0 0 0 1px var(--hairline)}
.cr-meta{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12.5px;color:var(--ink-3);margin-bottom:10px}
.cr-meta .pl{font-weight:640;color:var(--ink)}
.cr-body{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15.5px;line-height:1.55;margin:0 0 12px}
.cr-media{display:block;max-width:100%;max-height:520px;border-radius:12px;margin:0 0 12px;background:var(--hairline-2)}
.cr-strip{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;margin:0 0 12px;padding:0 0 8px;border-radius:12px}
.cr-strip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.cr-strip img{flex:0 0 auto;width:min(78%,360px);aspect-ratio:4/5;object-fit:cover;scroll-snap-align:start;border-radius:12px;background:var(--hairline-2)}
.cr-still{margin:0 0 12px}
.cr-still img{display:block;max-width:min(60%,240px);max-height:300px;border-radius:12px;background:var(--hairline-2)}
.cr-still figcaption{font-size:12.5px;color:var(--ink-3);margin-top:6px}
.cr-count{font-size:12.5px;color:var(--ink-3);margin:-4px 0 12px}
.cr-prev{font-size:13.5px;color:var(--ink-2);margin:0 0 12px;padding:8px 10px;border-radius:10px;background:var(--hairline-2);overflow-wrap:anywhere}
.cr-sent{font-size:13.5px;color:var(--ok);font-weight:600;margin:0 0 12px}
.cr-form label{display:block;font-size:13px;color:var(--ink-3);margin:10px 0 4px}
.cr-form textarea{width:100%;min-height:74px}
.cr-form input{width:100%;max-width:320px}
.cr-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.cr-acts button{min-height:44px}
.cr .empty{color:var(--ink-3);padding:18px 0}
.cr .made{margin-top:34px;display:flex;align-items:center;gap:8px;justify-content:center;font-size:12.5px;color:var(--ink-3)}
.cr .made a{color:var(--ink-3)}
.cr .made svg{width:16px;height:16px}
.cr-by{display:flex;align-items:center;gap:10px;margin:0 0 18px;font-weight:650;color:var(--ink);overflow-wrap:anywhere}
.cr-by img{max-height:36px;max-width:180px;border-radius:6px}
`;
var CR_JS = `
(function(){
  var K='mrkd-client-name', v='';
  try{ v=localStorage.getItem(K)||''; }catch(e){}
  document.querySelectorAll('input.cr-name').forEach(function(i){ if(!i.value) i.value=v; });
  document.addEventListener('submit',function(e){
    var f=e.target; if(!f||!f.classList||!f.classList.contains('cr-form')) return;
    var n=f.querySelector('input.cr-name'); if(!n) return;
    try{ var x=n.value.trim(); if(x) localStorage.setItem(K,x); else localStorage.removeItem(K); }catch(err){}
  });
})();
`;

var day = (ms: number) => {
  try { return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); } catch { return ""; }
};

type Post = { id: string; platform: string; body: string; status: string; image_key?: string | null; image_alt?: string | null; video_key?: string | null };
type Media = { image?: string; video?: string; slides?: { url: string; alt: string }[] };
type Answer = { decision: string; note?: string | null; name?: string | null; created_at: number };

var Made = () => <p class="made"><Mark />{"Made with "}<a href="/">{PRODUCT_NAME}</a></p>;

type Branding = { name: string; accent: string; logoUrl: string | null; whiteLabeled: boolean };
// The same white-label the shared dashboard wears (getBranding): the agency's
// logo and name on top, its accent on the buttons, and no "Made with" line.
var DEFAULT_ACCENT = "#0071e3";
var accentStyle = (b?: Branding | null) => {
  if (!b?.accent || b.accent.toLowerCase() === DEFAULT_ACCENT) return undefined;
  const p = brandPalette(b.accent);
  return `--accent:${p.hex};--accent-press:${p.press};--accent-ink:${p.inkLight};--accent-on:${p.onBrand}`;
};
var ByLine = ({ b }: { b?: Branding | null }) => b?.logoUrl || b?.whiteLabeled
  ? <p class="cr-by">{b.logoUrl ? <img src={b.logoUrl} alt={b.whiteLabeled ? b.name : ""} /> : null}{b.whiteLabeled ? <span>{b.name}</span> : null}</p>
  : null;

// What will be posted: the reel (muted until the client turns sound on) and the still image beside it, the
// carousel as a strip to swipe or scroll with the keyboard (right to left for
// Arabic), or else the image. URLs are signed per file and expire (routes/client-review.ts).
var PostMedia = ({ p, m }: { p: Post; m?: Media }) => {
  if (!m) return null;
  const rtl = lang(p.body) === "ar";
  return (
    <>
      {m.video ? <video class="cr-media" controls muted playsinline preload="metadata" poster={m.image} src={m.video} aria-label={`Reel for this ${platformName(p.platform)} post`} /> : null}
      {m.video && m.image && !m.slides ? (
        <figure class="cr-still">
          <img src={m.image} alt={p.image_alt ?? ""} loading="lazy" />
          <figcaption>{"The post's image"}</figcaption>
        </figure>
      ) : null}
      {m.slides ? (
        <>
          <div class="cr-strip" role="region" tabindex={0} dir={rtl ? "rtl" : "ltr"} aria-label={`Carousel, ${m.slides.length} slides`}>
            {m.slides.map((s) => <img src={s.url} alt={s.alt} loading="lazy" />)}
          </div>
          <p class="cr-count">{`${m.slides.length} slides. Swipe, or use the arrow keys, to see them all.`}</p>
        </>
      ) : null}
      {!m.video && !m.slides && m.image ? <img class="cr-media" src={m.image} alt={p.image_alt ?? ""} loading="lazy" /> : null}
    </>
  );
};

export var ClientReviewPage = ({ token, name, posts, media, answers, sent, branding }: { token: string; name: string; posts: Post[]; media?: Record<string, Media>; answers: Record<string, Answer>; sent?: string | null; branding?: Branding | null }) => (
  <Layout title={branding?.whiteLabeled ? `Posts for your review \u2014 ${branding.name}` : "Posts for your review"} noindex>
    <style dangerouslySetInnerHTML={{ __html: CR_CSS }} />
    <div class="cr" style={accentStyle(branding)}>
      <ByLine b={branding} />
      {name ? <p class="who" dir="auto" lang={lang(name)}>{name}</p> : null}
      <h1>{"Posts for your review"}</h1>
      <p class="sub">{"Read each post and tell the team what you think. Your answer goes straight to them. They make the final call and publish."}</p>
      {posts.length ? posts.map((p) => {
        const a = answers[p.id];
        const base = `/c/${token}`;
        return (
          <article class="cr-post" id={`post-${p.id}`}>
            <div class="cr-meta">
              <span class="pl">{platformName(p.platform)}</span>
              <span>{p.status === "approved" ? "Approved by the team" : "Waiting for review"}</span>
            </div>
            <p class="cr-body" dir="auto" lang={lang(p.body)}>{p.body}</p>
            <PostMedia p={p} m={media?.[p.id]} />
            {sent === p.id ? <p class="cr-sent" role="status">{"Thanks. The team has your answer."}</p> : null}
            {a ? (
              <p class="cr-prev" dir="auto">
                {"Your answer: " + (a.decision === "approved" ? "Looks good" : "Asked for changes")}
                {a.note ? " · " + a.note : ""}
                {a.name ? " · " + a.name : ""}
                {" · " + day(a.created_at)}
              </p>
            ) : null}
            <form class="cr-form" method="post" action={`${base}/posts/${p.id}/feedback`}>
              <label for={`n-${p.id}`}>{"Note for the team (needed to ask for changes)"}</label>
              <textarea id={`n-${p.id}`} name="note" maxlength={1000} required dir="auto" />
              <label for={`w-${p.id}`}>{"Your name (optional)"}</label>
              <input id={`w-${p.id}`} class="cr-name" name="name" maxlength={80} autocomplete="name" dir="auto" />
              <div class="cr-acts">
                <button type="submit" name="decision" value="approved" class="btn-accent" formnovalidate>{"Looks good"}</button>
                <button type="submit" name="decision" value="changes" class="btn-quiet">{"Ask for changes"}</button>
              </div>
            </form>
          </article>
        );
      }) : <p class="empty">{"Nothing is waiting for your review right now. Check back when the team sends new posts."}</p>}
      {branding?.whiteLabeled ? null : <Made />}
    </div>
    <script dangerouslySetInnerHTML={{ __html: CR_JS }} />
  </Layout>
);

export var ClientReviewMissing = (message?: string) => (
  <Layout title={message ? "Could not send" : "Link not found"} noindex>
    <style dangerouslySetInnerHTML={{ __html: CR_CSS }} />
    <div class="cr">
      <h1>{message ? "Could not send" : "Link not found"}</h1>
      <p class="sub">{message ? `${message[0].toUpperCase()}${message.slice(1)}. Go back and try again.` : "This review link is not valid or was turned off. Ask the team for a new one."}</p>
      <Made />
    </div>
  </Layout>
);
