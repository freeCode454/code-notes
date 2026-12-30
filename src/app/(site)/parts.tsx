import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import type { Entry } from "@/lib/site";
export function List({ posts }: { posts: Entry[] }) {
  if (!posts.length) return <p className="empty">暂时没有文章。</p>;
  return posts.map((p) => (
    <Link className="item" key={p.slug} href={"/posts/" + p.slug}>
      <Image
        width={360}
        height={228}
        unoptimized
        src={"/" + p.cover + ".webp"}
        alt=""
      />
      <div>
        <div className="meta">
          <span data-cat={p.category}>{p.category}</span>
          <CalendarDays size={14} />
          {p.date}
        </div>
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
      </div>
    </Link>
  ));
}
export function Archive({ posts }: { posts: Entry[] }) {
  return posts.map((p) => (
    <Link
      className="archive flex gap-4 items-center"
      key={p.slug}
      href={"/posts/" + p.slug}
    >
      <time>{p.date}</time>
      <strong>{p.title}</strong>
      <ArrowUpRight size={17} />
    </Link>
  ));
}
