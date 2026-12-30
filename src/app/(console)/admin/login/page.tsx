"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, Form, Alert } from "antd";
import { site } from "@/lib/site";
export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  async function submit(data: { email: string; password: string }) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      setError(
        response.status === 429
          ? "登录尝试过多，请稍后再试"
          : "登录失败，请检查邮箱和密码。",
      );
    } catch {
      setError("网络异常，请重试。");
    }
    setLoading(false);
  }
  return (
    <main className="login">
      <section className="panel">
        <Link href="/" className="logo">
          {site.name}
        </Link>
        <h1>登录写作后台</h1>
        <Form
          layout="vertical"
          onFinish={submit}
          size="large"
          disabled={loading}
        >
          <Form.Item
            name="email"
            label="站长邮箱"
            rules={[{ type: "email", required: true }]}
          >
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          {error && <Alert title={error} type="error" />}
          <Button htmlType="submit" type="primary" loading={loading} block>
            登录
          </Button>
        </Form>
      </section>
    </main>
  );
}
