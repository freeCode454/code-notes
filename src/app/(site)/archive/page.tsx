import { entries } from "@/lib/posts";
import { Archive } from "../parts";
export const metadata = { title: "归档" };
export default async function Page() {
  const posts = await entries();
  return (
    <div className="narrow">
      <h1 className="page-title">文章归档</h1>
      <Archive posts={posts} />
      {!posts.length && "暂时没有文章。"}
    </div>
  );
}
