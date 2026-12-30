import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { readPost } from "@/lib/posts";
import { Body } from "@/components/body";
type Props = { params: Promise<{ slug: string }> };
const load = cache(readPost);
export async function generateMetadata({ params }: Props) {
  const post = await load((await params).slug);
  return { title: post?.title, description: post?.summary };
}
export default async function Article({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();
  return (
    <article className="detail">
      <div className="meta">
        <span data-cat={p.category}>{p.category}</span>
        {p.date}
      </div>
      <h1>{p.title}</h1>
      <Image
        src={"/" + p.cover + ".webp"}
        alt=""
        width={720}
        height={456}
        unoptimized
      />
      <Body body={p.body} />
    </article>
  );
}
