import Link from "next/link";
export default function Missing() {
  return (
    <div className="narrow">
      <h1 className="page-title">找不到这篇文章</h1>
      <Link href="/posts">返回文章列表</Link>
    </div>
  );
}
