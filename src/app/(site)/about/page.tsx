import { site } from "@/lib/site";
export const metadata = { title: "关于" };
export default function Page() {
  return (
    <article className="detail">
      <h1>你好，我是 {site.author}</h1>
      <p className="mb-6">
        {site.description} 这里叫「{site.name}
        」。我把技术笔记、随笔和阅读记录放在一起，方便日后翻看。
      </p>
      <p>
        这个博客本身也是一个持续更新的项目。前台和写作后台使用 Next.js、React 和
        TypeScript，文章保存在 PostgreSQL。
      </p>
      <div className="flex gap-6 mt-8">
        <a href={site.github}>GitHub</a>
        <a href={site.github + "/code-notes"}>博客源码</a>
      </div>
    </article>
  );
}
