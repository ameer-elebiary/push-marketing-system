import { Layout } from "./layout";
import { Mark } from "./design";
import { PRODUCT_NAME } from "../brand/identity";

// A brand's link-in-bio page (/b/<slug>). The visitor came from an Instagram
// or TikTok profile: one column, big tap targets, the brand's name first, and
// every link a tracked /l/ code so the click counts on the post it came from.
var AR = /[\u0600-\u06FF]/;
var BIO_CSS = `
.bio{max-width:480px;margin:0 auto;padding:clamp(28px,7vw,56px) 16px 40px}
.bio h1{font-size:clamp(26px,6vw,34px);line-height:1.08;letter-spacing:-.03em;margin:0 0 6px;overflow-wrap:anywhere}
.bio .sub{color:var(--ink-3);margin:0 0 22px;font-size:15px}
.bio ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.bio a.bio-link{display:block;padding:15px 18px;border-radius:14px;background:var(--glass-solid);color:var(--ink);
  text-decoration:none;font-weight:600;font-size:15.5px;line-height:1.35;box-shadow:var(--shadow-1),inset 0 0 0 1px var(--hairline);
  overflow-wrap:anywhere;min-height:48px}
.bio a.bio-link:hover{box-shadow:var(--shadow-2),inset 0 0 0 1.5px var(--accent)}
.bio a.bio-link:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.bio .empty{color:var(--ink-3);padding:18px 0}
.bio .made{margin-top:34px;display:flex;align-items:center;gap:8px;justify-content:center;font-size:12.5px;color:var(--ink-3)}
.bio .made a{color:var(--ink-3)}
.bio .made svg{width:16px;height:16px}
`;

export var BioPage = ({ name, links }: { name: string; links: { code: string; label: string }[] }) => (
  <Layout title={`${name} — links`} description={`The latest from ${name}.`}>
    <style dangerouslySetInnerHTML={{ __html: BIO_CSS }} />
    <div class="bio">
      <h1 dir="auto" lang={AR.test(name) ? "ar" : undefined}>{name}</h1>
      <p class="sub">{"From our latest posts"}</p>
      {links.length ? (
        <ul>
          {links.map((l) => (
            <li><a class="bio-link" dir="auto" lang={AR.test(l.label) ? "ar" : undefined} href={`/l/${encodeURIComponent(l.code)}`} rel="nofollow">{l.label}</a></li>
          ))}
        </ul>
      ) : (
        <p class="empty">{"Nothing linked yet. Check back after the next post."}</p>
      )}
      <p class="made"><Mark />{"Made with "}<a href="/">{PRODUCT_NAME}</a></p>
    </div>
  </Layout>
);
