import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Editor } from "../editor";
import type { JSONContent } from "@tiptap/react";
export default async function Edit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (id === "new") return <Editor />;
  const post = await db.post.findUnique({
    where: { id },
    include: { draft: true, published: { select: { version: true } } },
  });
  if (!post?.draft) notFound();
  const { version, title, summary, category, cover, body } = post.draft;
  return (
    <Editor
      initial={{
        id,
        version,
        title,
        summary,
        category,
        cover,
        body: body as JSONContent,
        published: !!post.publishedId,
        current: post.published?.version === version,
      }}
    />
  );
}
