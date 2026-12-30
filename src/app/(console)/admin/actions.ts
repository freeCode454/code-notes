"use server";
import { admin } from "@/lib/auth";
import { validate } from "@/lib/draft";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
export async function savePost(value: unknown) {
  if (!(await admin()))
    return { error: "登录已失效，请在新窗口重新登录后重试。" };
  const parsed = validate(value);
  if (!parsed.data) return { error: parsed.error };
  const { action, id, version, ...values } = parsed.data;
  const result = await db.$transaction(async (tx) => {
    const postId =
      id ??
      (await tx.post.create({ data: { slug: randomUUID().slice(0, 12) } })).id;
    // Claim this version before changing the public pointer, even for a withdrawal.
    if (id) {
      const update = await tx.postDraft.updateMany({
        where: { postId, version },
        data: { ...values, version: { increment: 1 } },
      });
      if (!update.count)
        return {
          error: "文章已在其他窗口更新，请先复制当前修改，再刷新页面。",
        };
    } else await tx.postDraft.create({ data: { postId, ...values } });
    const next = id ? version + 1 : 1;
    const post = await tx.post.findUniqueOrThrow({ where: { id: postId } });
    if (action === "publish") {
      const revision = await tx.postRevision.create({
        data: {
          ...values,
          title: values.title.trim(),
          summary: values.summary.trim() || parsed.excerpt,
          postId,
          version: next,
        },
      });
      await tx.post.update({
        where: { id: postId },
        data: {
          publishedId: revision.id,
          publishedAt: post.publishedAt ?? new Date(),
        },
      });
    } else if (action === "withdraw") {
      await tx.post.update({
        where: { id: postId },
        data: { publishedId: null },
      });
    }
    return { id: postId, version: next, slug: post.slug };
  });
  if ("id" in result && action !== "save") {
    for (const path of [
      "/",
      "/archive",
      "/posts",
      "/feed.xml",
      "/posts/" + result.slug,
    ])
      revalidatePath(path);
  }
  return result;
}
