import Link from "next/link";
import { entries } from "@/lib/posts";
import { categories } from "@/lib/site";
import { List } from "../parts";
export const metadata = { title: "文章" };
export default async function Posts({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const query = String(q ?? "")
    .trim()
    .toLowerCase();
  const posts = (await entries()).filter(
    (p) =>
      (!category || category === p.category) &&
      (p.title + p.summary).toLowerCase().includes(query),
  );
  return (
    <div className="narrow">
      <h1 className="page-title">{query ? "搜索「" + query + "」" : "文章"}</h1>
      <div className="filters">
        {["全部", ...categories].map((c) => (
          <Link
            key={c}
            className={!query && (category || "全部") === c ? "selected" : ""}
            href={c === "全部" ? "/posts" : "/posts?category=" + c}
          >
            {c}
          </Link>
        ))}
      </div>
      <List posts={posts} />
    </div>
  );
}
