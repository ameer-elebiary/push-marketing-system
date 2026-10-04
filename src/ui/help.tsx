import { raw } from "hono/html";
import { PRODUCT_NAME } from "../brand/identity";
import { HELP_DOCS } from "../help/content";
import { firstParagraph, renderMarkdown } from "../help/markdown";
import { Shard } from "./design";
import { Layout } from "./layout";
import { Footer } from "./legal";
import { MarketingNav } from "./pages";

// The help centre: docs/help/*.md, rendered on the server. Public, so the
// marketing site and emails can link straight to an article. Everyone gets the
// marketing chrome; the app's Help menu links here.
const INDEX = HELP_DOCS.find((d) => d.slug === "index")!;
const ARTICLES = HELP_DOCS.filter((d) => d.slug !== "index");
export const HELP_SLUGS = ARTICLES.map((d) => d.slug);

// The index groups the guides by the job a reader is doing when they get stuck.
// A guide not named here still shows, under "More", so a new file never vanishes.
type Doc = (typeof ARTICLES)[number];
const GROUPS: Array<[string, string[]]> = [
  ["Start", ["getting-started", "sample-workspace", "ask-mrkd"]],
  ["Write and publish", ["channels", "connect-linkedin", "occasions", "arabic-content"]],
  ["Images, reels and carousels", ["brand-kit", "reels", "carousels"]],
  ["Work with your team", ["approvals-and-team", "client-review-link", "notifications-and-emails"]],
  ["Measure", ["results", "sales-tracking", "link-in-bio"]],
];
const grouped = (): Array<[string, Doc[]]> => {
  const named = new Set(GROUPS.flatMap(([, s]) => s));
  const out: Array<[string, Doc[]]> = GROUPS.map(([h, slugs]) =>
    [h, slugs.map((sl) => ARTICLES.find((d) => d.slug === sl)).filter((d): d is Doc => !!d)]);
  const rest = ARTICLES.filter((d) => !named.has(d.slug));
  if (rest.length) out.push(["More", rest]);
  return out.filter(([, docs]) => docs.length);
};

export const HelpIndex = () => <Layout title={`Help — ${PRODUCT_NAME}`} description={INDEX.summary} wide chrome={<MarketingNav home="/" />} canonical="/help">
  <div class="hp">
    <div class="pm-wrap hp-index">
      <h1 class="pm-title">{INDEX.title}</h1>
      <p class="pm-lede">{INDEX.summary}</p>
      <label class="hp-find" for="hpFind">
        <span class="sr-only">Find a guide</span>
        <input id="hpFind" type="search" placeholder="Find a guide" autocomplete="off" />
      </label>
      {grouped().map(([h, docs]) => <section class="hp-group" aria-label={h}>
        <h2>{h}</h2>
        <ul>
          {docs.map((d) => <li><a class="hp-card" href={`/help/${d.slug}`}><b>{d.title}</b><span>{d.summary}</span></a></li>)}
        </ul>
      </section>)}
      <p id="hpNone" class="pm-note" hidden>No guide matches that. Try a shorter word.</p>
      <script dangerouslySetInnerHTML={{ __html: `
        (function(){
          var q=document.getElementById('hpFind'), none=document.getElementById('hpNone');
          q.addEventListener('input',function(){
            var t=q.value.trim().toLowerCase(), any=false;
            document.querySelectorAll('.hp-group').forEach(function(g){
              var shown=0;
              g.querySelectorAll('li').forEach(function(li){ var m=!t||li.textContent.toLowerCase().indexOf(t)>=0; li.hidden=!m; if(m) shown++; });
              g.hidden=!shown; if(shown) any=true;
            });
            none.hidden=any;
          });
        })();
      ` }} />
    </div>
  </div>
  <Footer />
</Layout>;

export const HelpArticle = ({ slug }: { slug: string }) => {
  const i = ARTICLES.findIndex((d) => d.slug === slug);
  const doc = ARTICLES[i];
  const prev = ARTICLES[i - 1];
  const next = ARTICLES[i + 1];
  return <Layout title={`${doc.title} — ${PRODUCT_NAME} help`} description={firstParagraph(doc.body) || doc.summary} wide chrome={<MarketingNav home="/" />} canonical={`/help/${doc.slug}`}>
    <div class="hp">
      <div class="pm-wrap hp-grid">
        <nav class="hp-side" aria-label="Help articles">
          <a class="hp-side-h" href="/help">All help</a>
          <ol>
            {ARTICLES.map((d) => <li><a class="pm-place" href={`/help/${d.slug}`} aria-current={d.slug === slug ? "page" : void 0}><Shard />{d.title}</a></li>)}
          </ol>
        </nav>
        <article class="hp-doc lg-doc">
          <p class="hp-back"><a href="/help">{"← Back to all help"}</a></p>
          <h1 class="pm-title">{doc.title}</h1>
          {raw(renderMarkdown(doc.body))}
          <nav class="hp-pn" aria-label="More help">
            {prev ? <a class="prev" href={`/help/${prev.slug}`}><small>Previous</small>{prev.title}</a> : <span />}
            {next ? <a class="next" href={`/help/${next.slug}`}><small>Next</small>{next.title}</a> : <span />}
          </nav>
        </article>
      </div>
    </div>
    <Footer />
  </Layout>;
};
