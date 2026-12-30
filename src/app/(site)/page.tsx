import Link from "next/link";
import {
  ArrowRight,
  FolderOpen,
  Rss,
  Feather,
  ChevronRight,
} from "lucide-react";
import { site } from "@/lib/site";
import { entries } from "@/lib/posts";
import { List } from "./parts";
export default async function Home() {
  const posts = await entries();
  const cats = Object.entries(Object.groupBy(posts, (p) => p.category));
  return (
    <>
      <section className="hero">
        <h1>
          你好，我是 <em>{site.author}</em>
        </h1>
        <p>{site.description}</p>
        <div className="flex items-center gap-3">
          <Link className="primary" href="/about">
            关于我 <ArrowRight size={17} />
          </Link>
          <a className="round" href={site.github} aria-label="GitHub">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .5A12 12 0 0 0 8.2 24c.6.1.8-.26.8-.57v-2.1c-3.34.73-4.04-1.4-4.04-1.4-.55-1.4-1.34-1.77-1.34-1.77-1.1-.75.08-.73.08-.73 1.2.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .1-.78.41-1.31.76-1.61-2.67-.31-5.47-1.34-5.47-5.94 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.53.12-3.18 0 0 1-.32 3.3 1.23a11 11 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18a4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.81 5.63-5.48 5.93.43.37.82 1.1.82 2.23v3.15c0 .31.2.68.82.56A12 12 0 0 0 12 .5Z" />
            </svg>
          </a>
          <a className="round" href="/feed.xml" aria-label="RSS 订阅">
            <Rss size={19} />
          </a>
        </div>
      </section>
      <div className="columns">
        <section>
          <div className="section-title flex items-center justify-between">
            <h2>最新文章</h2>
            <Link href="/posts">
              全部文章 <ArrowRight size={16} />
            </Link>
          </div>
          <List posts={posts.slice(0, 5)} />
        </section>
        <aside>
          <div className="note">
            <h3>
              <Feather size={19} /> 写在这里
            </h3>
            <p>把踩过的坑写给未来的自己，也给代码之外的日子留点位置。</p>
            <b>— {site.author}</b>
          </div>
          {cats.length > 0 && (
            <div className="cats">
              <h3>
                <FolderOpen size={20} />
                文章分类
              </h3>
              {cats.map(([name, items]) => (
                <Link key={name} href={"/posts?category=" + name}>
                  <i data-cat={name} />
                  {name}
                  <span>{items?.length}</span>
                  <ChevronRight size={15} />
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
