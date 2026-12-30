import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Body } from "@/components/body";
import Image from "next/image";
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const draft = await db.postDraft.findUnique({
    where: { postId: (await params).id },
  });
  if (!draft) notFound();
  return (
    <main className="dashboard preview">
      <p>草稿预览 · 仅站长可见</p>
      <article className="panel">
        <h1>{draft.title || "无标题"}</h1>
        <Image
          src={"/" + draft.cover + ".webp"}
          width={720}
          height={456}
          unoptimized
          alt=""
        />
        <Body body={draft.body} />
      </article>
    </main>
  );
}
