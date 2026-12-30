import { z } from "zod";
import { categories } from "./site";
const mark = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["bold", "italic", "code", "strike", "underline"]) }),
  z.object({
    type: z.literal("link"),
    attrs: z.object({ href: z.url({ protocol: /^https?$/i }) }),
  }),
]);
// Persist only the subset of Tiptap supported by both the editor and renderer.
const node = z.object({
  type: z.enum([
    "doc",
    "text",
    "paragraph",
    "heading",
    "hardBreak",
    "blockquote",
    "codeBlock",
    "bulletList",
    "orderedList",
    "listItem",
    "horizontalRule",
  ]),
  text: z.string().optional(),
  attrs: z
    .object({
      level: z.union([z.literal(2), z.literal(3)]).optional(),
      language: z
        .string()
        .regex(/^[\w+-]{1,30}$/)
        .nullable()
        .optional(),
      start: z.number().int().positive().optional(),
    })
    .optional(),
  marks: z.array(mark).optional(),
  get content(): z.ZodOptional<z.ZodArray<typeof node>> {
    return z.array(node).optional();
  },
});
export const draftInput = z.object({
  id: z.string().max(80).nullable(),
  version: z.number().int().nonnegative(),
  action: z.enum(["save", "publish", "withdraw"]),
  title: z.string().max(140),
  category: z.enum(categories),
  cover: z.enum(["studio", "night", "hills"]),
  summary: z.string().max(300),
  body: node.refine((n) => n.type === "doc" && !!n.content?.length),
});
type Node = z.infer<typeof node>;
function text(n: Node): string {
  return n.text ?? n.content?.map(text).join(" ") ?? "";
}
export function validate(value: unknown) {
  const result = draftInput.safeParse(value);
  if (!result.success)
    return {
      error: "请检查标题、摘要和正文格式。链接仅支持 http 和 https。",
    } as const;
  const data = result.data;
  const plain = text(data.body).trim();
  if (data.action === "publish" && (!data.title.trim() || !plain))
    return { error: "发布前请填写标题和正文。" } as const;
  return { data, excerpt: plain.slice(0, 100) };
}
