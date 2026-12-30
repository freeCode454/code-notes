"use client";
import Link from "next/link";
import { Button, Input, Table, Tag, Select, App } from "antd";
import {
  PlusOutlined,
  ExportOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { site } from "@/lib/site";
type Row = {
  id: string;
  title: string;
  slug: string;
  updatedAt: string;
  category: string;
  status: string;
};
export function PostTable({ rows }: { rows: Row[] }) {
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("全部状态");
  const { message } = App.useApp();
  async function logout() {
    try {
      const res = await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (res.ok) {
        location.replace("/admin/login");
        return;
      }
    } catch {}
    message.error("退出失败，请重试");
  }
  return (
    <main className="dashboard">
      <header>
        <Link className="logo" href="/">
          {site.name} · 写作后台
        </Link>
        <Button href="/" icon={<ExportOutlined />}>
          查看博客
        </Button>
        <Button onClick={logout} icon={<LogoutOutlined />}>
          退出
        </Button>
      </header>
      <section className="panel">
        <header>
          <h1>文章管理</h1>
          <Button type="primary" href="/admin/new" icon={<PlusOutlined />}>
            写文章
          </Button>
        </header>
        <div className="filters">
          <Input.Search
            placeholder="搜索文章标题"
            allowClear
            aria-label="搜索标题"
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            aria-label="发布状态"
            value={status}
            style={{ width: 180 }}
            options={["全部状态", "草稿", "已发布", "有未发布修改"].map(
              (value) => ({ value }),
            )}
            onChange={setStatus}
          />
        </div>
        <Table<Row>
          scroll={{ x: 760 }}
          rowKey="id"
          dataSource={rows.filter(
            (r) =>
              (status === "全部状态" || r.status === status) &&
              r.title.toLowerCase().includes(search.trim().toLowerCase()),
          )}
          columns={[
            {
              title: "文章标题",
              render: (_, r) => (
                <a href={"/admin/" + r.id}>{r.title || "无标题"}</a>
              ),
            },
            { title: "分类", dataIndex: "category", width: 84 },
            {
              title: "状态",
              width: 156,
              render: (_, r) => (
                <Tag
                  color={
                    r.status === "已发布"
                      ? "green"
                      : r.status === "草稿"
                        ? "default"
                        : "orange"
                  }
                >
                  {r.status}
                </Tag>
              ),
            },
            {
              title: "最后保存",
              width: 192,
              sorter: (a, b) => a.updatedAt.localeCompare(b.updatedAt),
              render: (_, r) =>
                new Date(r.updatedAt).toLocaleString("zh-CN", {
                  timeZone: "Asia/Shanghai",
                  hour12: false,
                }),
            },
            {
              title: "操作",
              width: 112,
              render: (_, r) => (
                <>
                  <a href={"/admin/" + r.id}>编辑</a>
                  {r.status !== "草稿" && (
                    <a style={{ marginLeft: 14 }} href={"/posts/" + r.slug}>
                      查看
                    </a>
                  )}
                </>
              ),
            },
          ]}
        />
      </section>
    </main>
  );
}
