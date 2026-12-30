"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type JSONContent } from "@tiptap/react";
import { Button, Input, Select, Alert, Popconfirm } from "antd";
import { extensions } from "@/lib/extensions";
import { categories, covers } from "@/lib/site";
import { savePost } from "./actions";
import "@/components/body.css";
type Draft = {
  id: string | null;
  version: number;
  title: string;
  summary: string;
  category: string;
  cover: string;
  body: JSONContent;
  published: boolean;
  current?: boolean;
};
const blank: Draft = {
  id: null,
  version: 0,
  title: "",
  summary: "",
  category: "随笔",
  cover: "studio",
  body: { type: "doc", content: [{ type: "paragraph" }] },
  published: false,
};
export function Editor({ initial = blank }: { initial?: Draft }) {
  const [draft, setDraft] = useState(initial);
  const [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(
      initial.current ? "已发布" : initial.id ? "草稿已保存" : "",
    );
  const edits = useRef(0),
    saving = useRef(false);
  function patch(change: Partial<Draft>) {
    edits.current++;
    setDirty(true);
    setError("");
    setDraft((prev) => ({ ...prev, ...change }));
  }
  const editor = useEditor({
    extensions,
    immediatelyRender: false,
    content: initial.body,
    editorProps: { attributes: { role: "textbox", "aria-label": "文章正文" } },
    onUpdate: ({ editor }) => patch({ body: editor.getJSON() }),
  });
  async function save(action: "save" | "publish" | "withdraw") {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError("");
    const at = edits.current;
    try {
      const result = await savePost({ ...draft, action });
      if (!("id" in result) || !result.id) {
        setError(result.error ?? "保存失败，请重试");
        return;
      }
      const { id, version } = result;
      if (!draft.id) window.history.replaceState(null, "", "/admin/" + id);
      setDraft((prev) => ({
        ...prev,
        id,
        version,
        published:
          action === "publish" || (action === "save" && prev.published),
      }));
      setDirty(at !== edits.current);
      setNotice(
        { publish: "已发布", save: "草稿已保存", withdraw: "已撤稿" }[action],
      );
    } catch {
      setError("保存失败，编辑内容已保留。请检查网络后重试。");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!dirty) return;
    const before = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", before);
    const timer =
      busy || error ? undefined : setTimeout(() => void save("save"), 2000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", before);
    };
  });
  const tools = editor
    ? [
        { label: "粗体", run: () => editor.chain().focus().toggleBold().run() },
        {
          label: "斜体",
          run: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: "小标题",
          run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: "列表",
          run: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: "引用",
          run: () => editor.chain().focus().toggleBlockquote().run(),
        },
        {
          label: "代码块",
          run: () => editor.chain().focus().toggleCodeBlock().run(),
        },
        {
          label: "链接",
          run: () => {
            const href = window.prompt(
              "输入 https 或 http 网址，留空取消链接",
              editor.getAttributes("link").href || "",
            );
            if (href === null) return;
            const chain = editor.chain().focus().extendMarkRange("link");
            if (!href) chain.unsetLink().run();
            else if (/^https?:\/\//i.test(href)) chain.setLink({ href }).run();
            else window.alert("请输入完整网址");
          },
        },
      ]
    : [];
  if (!editor)
    return (
      <main className="dashboard" role="status">
        正在加载编辑器…
      </main>
    );
  return (
    <main className="dashboard writer">
      <div className="editor-head">
        <Link
          href="/admin"
          prefetch={false}
          onNavigate={(event) => {
            if (dirty && !confirm("修改尚未保存，确定离开吗？"))
              event.preventDefault();
          }}
        >
          ← 文章管理
        </Link>
        <span role="status" className="state">
          {busy ? "保存中…" : dirty ? "尚未保存" : notice || "编辑文章"}
        </span>
        <Button disabled={busy} onClick={() => save("save")}>
          保存草稿
        </Button>
        <Button
          disabled={!draft.id || dirty || busy}
          href={draft.id ? "/admin/" + draft.id + "/preview" : undefined}
          target="_blank"
        >
          预览
        </Button>
        {draft.published && (
          <Popconfirm
            title="确认撤下公开文章？"
            onConfirm={() => save("withdraw")}
          >
            <Button danger disabled={busy}>
              撤稿
            </Button>
          </Popconfirm>
        )}
        <Button type="primary" disabled={busy} onClick={() => save("publish")}>
          {draft.published ? "更新发布" : "发布文章"}
        </Button>
      </div>
      <section className="panel">
        {error && <Alert type="error" title={error} showIcon />}
        <label>
          标题
          <Input
            className="title"
            maxLength={140}
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="文章标题"
          />
        </label>
        <label>
          摘要
          <Input.TextArea
            value={draft.summary}
            maxLength={300}
            placeholder="留空时自动提取正文"
            onChange={(e) => patch({ summary: e.target.value })}
          />
        </label>
        分类{" "}
        <Select
          aria-label="分类"
          options={categories.map((value) => ({ value }))}
          value={draft.category}
          onChange={(category) => patch({ category })}
        />
        封面{" "}
        <Select
          aria-label="封面"
          value={draft.cover}
          options={Object.entries(covers).map(([value, label]) => ({
            value,
            label,
          }))}
          onChange={(cover) => patch({ cover })}
        />
        <div className="format">
          {tools.map(({ label, run }) => (
            <Button key={label} type="text" onClick={run}>
              {label}
            </Button>
          ))}
        </div>
        <EditorContent className="prose" editor={editor} />
      </section>
    </main>
  );
}
