import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RedesignPage from "@/redesign/RedesignPage";
import { blogPostPage } from "@/redesign/blog";
import postTemplate from "@/redesign/generated/blog-post";
import blogTemplate from "@/redesign/generated/blog";
import { getPublishedPosts, getPostBySlug } from "@/lib/cms/queries/posts";
import { transformCmsPostToBlogPost, type BlogPost } from "@/lib/blog";
import { breadcrumbs, orgRef, SITE_ID } from "@/lib/schema";

// A profile page for each byline (LinkedIn or a bio page) helps search engines and AI tools
// tell who wrote a post. Add one per author name as it appears on posts.
const AUTHOR_PROFILES: Record<string, string> = {};

const baseUrl = "https://kreatale.com";

export const revalidate = 60;
// Allow dynamic params not in generateStaticParams (for new posts created after build)
export const dynamicParams = true;

export async function generateStaticParams() {
  const locales = ["en", "id"];
  const allParams: Array<{ locale: string; slug: string }> = [];

  try {
    for (const locale of locales) {
      const posts = await getPublishedPosts(locale);
      const blogPosts = posts.map(transformCmsPostToBlogPost);

      for (const post of blogPosts) {
        if (post.slug) {
          allParams.push({
            locale,
            slug: post.slug,
          });
        }
      }
    }
  } catch (error) {
    console.error("Error generating static params for blog posts:", error);
  }

  return allParams;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;

  let post: BlogPost | null = null;
  try {
    const result = await getPostBySlug(slug, locale);

    // Only show published posts
    if (result && result.post.status === "published") {
      post = transformCmsPostToBlogPost(result);
    }
  } catch (error) {
    console.error("Error fetching blog post:", error);
  }

  if (!post) {
    return {
      title: "Post not found",
    };
  }

  const title = post.title;
  const description = post.excerpt || post.title;
  const publishedTime = post.publishedDate || post.createdAt;
  const modifiedTime = post.updatedAt;

  return {
    // the blog layout sets its own title, so add the brand here
    title: { absolute: `${title} | Kreatale` },
    description,
    authors: post.author ? [{ name: post.author }] : undefined,
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}/blog/${slug}`,
      siteName: "Kreatale",
      locale: locale === "en" ? "en_US" : "id_ID",
      type: "article",
      publishedTime: publishedTime,
      modifiedTime: modifiedTime,
      authors: post.author ? [post.author] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    // translated posts have their own slugs, so each post only declares itself
    alternates: {
      canonical: `${baseUrl}/${locale}/blog/${slug}`,
      languages: { [locale]: `${baseUrl}/${locale}/blog/${slug}` },
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  let post: BlogPost | null = null;
  try {
    const result = await getPostBySlug(slug, locale);

    // Only show published posts
    if (result && result.post.status === "published") {
      post = transformCmsPostToBlogPost(result);
    }
  } catch (error) {
    console.error("Error fetching blog post:", error);
  }

  if (!post) {
    notFound();
  }

  const postUrl = `${baseUrl}/${locale}/blog/${slug}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    headline: post.title,
    description: post.excerpt || post.title,
    image: post.featuredImage || `${postUrl}/opengraph-image`,
    datePublished: post.publishedDate || post.createdAt,
    dateModified: post.updatedAt,
    inLanguage: locale,
    author: post.author
      ? {
          "@type": "Person",
          name: post.author,
          worksFor: orgRef,
          ...(AUTHOR_PROFILES[post.author] ? { url: AUTHOR_PROFILES[post.author] } : {}),
        }
      : orgRef,
    publisher: orgRef,
    isPartOf: { "@id": SITE_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
  };
  const blogHome = `${baseUrl}/${locale}/blog`;
  const crumbSchema = breadcrumbs([
    { name: "Kreatale", url: `${baseUrl}/en` },
    { name: "Blog", url: blogHome },
    { name: post.title, url: postUrl },
  ]);

  let more: BlogPost[] = [];
  try {
    more = (await getPublishedPosts(locale))
      .map(transformCmsPostToBlogPost)
      .filter((p) => p.slug !== post.slug)
      .slice(0, 3);
  } catch (error) {
    console.error("Error fetching related posts:", error);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbSchema) }} />
      <RedesignPage
        page={blogPostPage(
          postTemplate,
          post,
          more,
          blogTemplate.covers,
          blogTemplate.featuredCover || "",
          locale,
        )}
        locale={locale}
        id="blog-post"
      />
    </>
  );
}
