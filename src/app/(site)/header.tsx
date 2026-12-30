"use client";
import { Menu, X, Moon, Sun, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { site } from "@/lib/site";
export function Header() {
  const path = usePathname(),
    [menu, setMenu] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dialog.current?.showModal();
      }
      if (e.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function theme() {
    const el = document.documentElement;
    el.dataset.theme = el.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.theme = el.dataset.theme;
    } catch {}
  }
  return (
    <header className="wrap flex items-center justify-between">
      <Link
        href="/"
        className="brand flex items-center gap-2"
        onClick={() => setMenu(false)}
      >
        <span />
        {site.name}
      </Link>
      <nav className={menu ? "open" : ""}>
        {[
          ["/", "首页"],
          ["/posts", "文章"],
          ["/archive", "归档"],
          ["/about", "关于"],
        ].map(([url, title]) => (
          <Link
            key={url}
            href={url}
            onClick={() => setMenu(false)}
            aria-current={
              path === url || path.startsWith(url + "/") ? "page" : undefined
            }
          >
            {title}
          </Link>
        ))}
      </nav>
      <div className="tools flex items-center">
        <button
          aria-label="搜索文章"
          onClick={() => {
            setMenu(false);
            dialog.current?.showModal();
          }}
        >
          <Search />
        </button>
        <i />
        <button onClick={theme} aria-label="切换明暗主题">
          <Moon className="moon" />
          <Sun className="sun" />
        </button>
        <button
          className="hamburger"
          aria-expanded={menu}
          aria-label="导航菜单"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
      <dialog ref={dialog} aria-label="搜索文章">
        <form action="/posts" className="flex items-center gap-2">
          <input
            autoFocus
            required
            name="q"
            placeholder="搜索标题或摘要"
            aria-label="关键词"
          />
          <button>搜索</button>
          <button
            aria-label="关闭"
            type="button"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </form>
      </dialog>
    </header>
  );
}
