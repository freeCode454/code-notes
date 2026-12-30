import { describe, expect, it } from "vitest";
import { validate } from "../src/lib/draft";
const sample = {
  id: null,
  version: 0,
  action: "publish",
  title: "标题",
  summary: "",
  category: "随笔",
  cover: "studio",
  body: {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "读书笔记" }] },
    ],
  },
};
describe("稿件校验", () => {
  it("从正文生成摘要", () => expect(validate(sample).excerpt).toBe("读书笔记"));
  it("允许草稿暂无标题", () =>
    expect(
      validate({ ...sample, title: "", action: "save" }).error,
    ).toBeUndefined());
  it("拒绝发布空标题", () =>
    expect(validate({ ...sample, title: " " }).error).toBeDefined());
  it("拒绝脚本链接", () => {
    const body = {
      type: "doc",
      content: [
        {
          type: "text",
          text: "文字",
          marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
        },
      ],
    };
    expect(validate({ ...sample, body }).error).toBeDefined();
  });
  it("拒绝任意文件路径", () =>
    expect(validate({ ...sample, cover: "../file" }).error).toBeDefined());
});
