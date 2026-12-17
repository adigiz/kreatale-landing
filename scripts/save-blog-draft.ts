/**
 * Saves a finished blog post into the CMS.
 *
 *   npm run blog:draft   -- docs/marketing/drafts/<slug>.<locale>.html   # saved as a draft
 *   npm run blog:publish -- docs/marketing/drafts/<slug>.<locale>.html   # published now
 *   add --dry-run to either to run every check without writing to the CMS
 *
 * Publishing refuses a post that still has [placeholder] markers or REVIEW NOTES, or that fails
 * the on-page SEO checks in blog-seo-checks.ts (title and description length, target search in
 * the title and opening, 3–8 sections, 600+ words, working internal links, a source link, image
 * alt text). Save those with blog:draft for a person to finish. Published posts appear on
 * /<locale>/blog within a minute (the pages revalidate every 60 s).
 *
 * File format: an HTML comment with JSON metadata on the first line, then the post body as HTML
 * (h2, h3, p, ul/ol, blockquote, table, a, strong, em; no <h1>, since the page renders the title):
 *
 *   <!--meta {"title": "...", "slug": "...", "excerpt": "...", "category": "web", "locale": "en", "keyword": "target search"} -->
 *   <p>...</p>
 *
 * The author is the user with BLOG_AUTHOR_EMAIL from .env.local, or the first admin user.
 */
import { config } from "dotenv";
import { readFileSync } from "fs";
import { eq, inArray } from "drizzle-orm";
import { db, users } from "../src/lib/cms/db";
import { createPost, getPostBySlug } from "../src/lib/cms/queries/posts";
import { blogLinks, checkPost } from "./blog-seo-checks";
import { BLOG_CATEGORY_IDS } from "../src/lib/blogCategories";

config({ path: ".env.local" });

async function main() {
  const args = process.argv.slice(2);
  const publish = args.includes("--publish");
  const dryRun = args.includes("--dry-run");
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) throw new Error("Pass the draft file path, e.g. docs/marketing/drafts/my-post.en.html");
  const raw = readFileSync(file, "utf8");
  const m = raw.match(/^\s*<!--meta\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error("Missing <!--meta {...} --> header on the first line");
  const meta = JSON.parse(m[1]);
  const content = raw.slice(m[0].length).trim();

  for (const k of ["title", "slug", "excerpt", "category", "locale"]) if (!meta[k]) throw new Error(`meta.${k} is required`);
  if (!(BLOG_CATEGORY_IDS as readonly string[]).includes(meta.category)) throw new Error(`category must be one of ${BLOG_CATEGORY_IDS.join(", ")}`);
  if (!["en", "id"].includes(meta.locale)) throw new Error("locale must be en or id");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error("slug must be lowercase-with-dashes");
  const { errors, warnings, words } = checkPost(meta, content);
  if (/\[(placeholder|todo|tbd)[^\]]*\]/i.test(content)) errors.unshift("It still has [placeholder] markers.");
  if (/REVIEW NOTES/i.test(raw)) errors.unshift("It has REVIEW NOTES from a failed review.");
  for (const l of blogLinks(content)) {
    const linked = await getPostBySlug(l.slug, l.locale);
    if (!linked || linked.post.status !== "published") errors.push(`It links to /${l.locale}/blog/${l.slug}, which isn't a published post.`);
  }
  for (const w of warnings) console.warn(`SEO note: ${w}`);
  if (errors.length) {
    const list = errors.map((e) => `  - ${e}`).join("\n");
    if (publish) throw new Error(`Not publishing. Fix these, or save it with blog:draft for a person to finish:\n${list}`);
    console.warn(`Fix before publishing:\n${list}`);
  }

  if (await getPostBySlug(meta.slug, meta.locale)) throw new Error(`A post with slug "${meta.slug}" (${meta.locale}) already exists. Not overwriting.`);

  const email = process.env.BLOG_AUTHOR_EMAIL;
  const [author] = email
    ? await db.select().from(users).where(eq(users.email, email)).limit(1)
    : await db.select().from(users).where(inArray(users.role, ["super_admin", "admin"] as any)).limit(1);
  if (!author) throw new Error("No author found. Set BLOG_AUTHOR_EMAIL in .env.local to a CMS user's email.");

  if (dryRun) {
    console.log(
      errors.length
        ? `Dry run: "${meta.title}" would be saved as a draft, but can't be published yet (see above). Nothing written.`
        : `Dry run: "${meta.title}" (${meta.locale}, ${words} words) passes every check and can be published. Nothing written.`,
    );
    process.exit(0);
  }

  const post = await createPost({
    title: meta.title,
    slug: meta.slug,
    excerpt: meta.excerpt,
    category: meta.category,
    locale: meta.locale,
    content,
    featuredImage: meta.featuredImage ?? null,
    authorId: author.id,
    status: publish ? "published" : "draft",
    publishedAt: publish ? new Date() : null,
  } as any);
  console.log(
    publish
      ? `Published "${meta.title}" (${meta.locale}) (id ${post.id}): https://kreatale.com/${meta.locale}/blog/${meta.slug} (live within a minute).`
      : `Saved draft "${meta.title}" (${meta.locale}) (id ${post.id}). Review and publish it in the admin panel.`,
  );
  process.exit(0);
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
