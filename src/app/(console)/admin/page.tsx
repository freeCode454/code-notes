import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { PostTable } from "./table";
export default async function Dashboard() {
  await requireAdmin();
  const rows = await db.post.findMany({
    orderBy: { draft: { updatedAt: "desc" } },
    select: {
      id: true,
      slug: true,
      published: { select: { version: true } },
      draft: {
        select: { title: true, version: true, updatedAt: true, category: true },
      },
    },
  });
  return (
    <PostTable
      rows={rows.flatMap(({ draft, published, id, slug }) =>
        draft
          ? [
              {
                title: draft.title,
                id,
                slug,
                updatedAt: draft.updatedAt.toISOString(),
                category: draft.category,
                status: !published
                  ? "草稿"
                  : published.version === draft.version
                    ? "已发布"
                    : "有未发布修改",
              },
            ]
          : [],
      )}
    />
  );
}
