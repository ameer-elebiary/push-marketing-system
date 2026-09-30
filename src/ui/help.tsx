import { raw } from "hono/html";
import { PRODUCT_NAME } from "../brand/identity";
import { HELP_DOCS } from "../help/content";
import { firstParagraph, renderMarkdown } from "../help/markdown";
import { Layout } from "./layout";
import { Footer } from "./legal";
import { MarketingNav } from "./pages";

// The help centre: docs/help/*.md, rendered on the server. Public, so the
// marketing site and emails can link straight to an article. Everyone gets the
// marketing chrome; the app's Help menu links here.
const INDEX = HELP_DOCS.find((d) => d.slug === "index")!;
const ARTICLES = HELP_DOCS.filter((d) => d.slug !== "index");
export const HELP_SLUGS = ARTICLES.map((d) => d.slug);

export const HelpIndex = () => <Layout title={`Help — ${PRODUCT_NAME}`} description={INDEX.summary} wide chrome={<MarketingNav home="/" />} canonical="/help">
  <div class="hp">
    <div class="pm-wrap">
      <article class="hp-doc lg-doc hp-index">
        <h1 class="pm-title">{INDEX.title}</h1>
        {raw(renderMarkdown(INDEX.body))}
      </article>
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
            {ARTICLES.map((d) => <li><a href={`/help/${d.slug}`} aria-current={d.slug === slug ? "page" : void 0}>{d.title}</a></li>)}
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
