import { db } from "./db";
import { dateLabel } from "./site";
export async function entries() {
  const posts = await db.post.findMany({
    where: { publishedId: { not: null } },
    orderBy: { publishedAt: "desc" },
    select: {
      slug: true,
      publishedAt: true,
      published: {
        select: { title: true, summary: true, category: true, cover: true },
      },
    },
  });
  return posts.flatMap(({ published, publishedAt, slug }) =>
    published && publishedAt
      ? [{ ...published, slug, date: dateLabel(publishedAt) }]
      : [],
  );
}
export async function readPost(slug: string) {
  const post = await db.post.findUnique({
    where: { slug },
    select: { published: true, publishedAt: true },
  });
  if (!post?.published || !post.publishedAt) return null;
  return { ...post.published, date: dateLabel(post.publishedAt) };
}
