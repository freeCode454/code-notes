import "dotenv/config";
import { db } from "../src/lib/db";
const samples = [
  [
    "hello-notes",
    "为什么我决定从零开始搭建个人博客",
    "随笔",
    "studio",
    "想给散落在备忘录、聊天记录和代码仓库里的文字，找一个可以慢慢整理的地方。",
    "有一类问题，我总会遇见第二次。第一次花了一晚解决，第二次只记得自己解决过，却怎么也翻不到当时的记录。",
    "把过程也写下来",
    "所以这个博客会留一点空间给那些不太完整的过程。比如我为什么选择这个工具，哪里走了弯路，最后又是怎么验证的。",
    "写技术之外，也想留下散步时看到的光、读到一半的书和临时冒出来的小想法。等过段时间再回来，大概还能记起那天的心情。",
  ],
  [
    "walk",
    "去山里走走，把周末还给自己",
    "生活",
    "hills",
    "沿着湖边的小路慢慢走，远处的山一层层淡下去，木屋的屋顶还留着一点夕阳。",
    "走到湖边时，路分成两条。一条通往观景台，另一条贴着岸线钻进树林。我选了后者。",
    "听一会儿风",
    "松针踩上去很软，偶尔能听见对岸的鸟叫。坐下来才发现，风从湖面吹过来的时候，最先动的是脚边那些细细的草。",
    "回程时太阳落到山后，树下的空气凉了起来。没有赶上观景台的日落，倒记住了风的声音。",
  ],
  [
    "drafts",
    "用 PostgreSQL 把草稿和已发布文章分开",
    "技术",
    "night",
    "保存草稿时，访客还应该读到上一个版本。用一个简单的数据模型处理这个容易忽略的细节。",
    "假设文章已经发布，晚上想重写开头。编辑器每隔几秒就保存一次，线上文章会跟着改动吗？",
    "让公开页面只读快照",
    "把编辑中的内容写入独立的草稿表。发布时，在同一个事务中创建一份快照，再更新文章指向的公开版本。",
    "可以用两个浏览器窗口做一个小实验。左边修改文章并保存，右边匿名打开原文。只有点击发布后，右侧才应该出现新的标题。",
  ],
  [
    "reading",
    "读完一本书，留下一页笔记",
    "阅读",
    "studio",
    "合上书之后，试着用自己的话写下一个观点、一个疑问和一件想做的事。",
    "书上的折角越多，重新翻阅时越难知道从哪里开始。最近试着用一张纸给阅读画个句号。",
    "一张纸的限制",
    "先不看目录，凭印象写下最想和朋友分享的一句话。再翻回原书，确认有没有曲解原意。",
    "最后写下一个仍然想不明白的问题，留给下一本书。",
  ],
];
async function main() {
  for (const [
    i,
    [slug, title, category, cover, summary, first, heading, second, last],
  ] of samples.entries()) {
    const body = {
      type: "doc",
      content: [first, heading, second, last].map((text, j) => ({
        type: j === 1 ? "heading" : "paragraph",
        ...(j === 1 ? { attrs: { level: 2 } } : {}),
        content: [{ type: "text", text }],
      })),
    };
    const fields = { title, category, cover, summary, body };
    await db.$transaction(async (tx) => {
      if (await tx.post.findUnique({ where: { slug } })) return;
      const post = await tx.post.create({
        data: { slug, draft: { create: fields } },
      });
      const rev = await tx.postRevision.create({
        data: { ...fields, postId: post.id, version: 1 },
      });
      await tx.post.update({
        where: { id: post.id },
        data: {
          publishedId: rev.id,
          publishedAt: new Date(Date.UTC(2026, 11, 28 - 5 * i)),
        },
      });
    });
  }
}
main().finally(() => db.$disconnect());
