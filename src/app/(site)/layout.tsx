import { site } from "@/lib/site";
import { Header } from "./header";
import "./site.css";
export const metadata = {
  title: { default: site.name, template: "%s · " + site.name },
  description: site.description,
};
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}",
          }}
        />
        <a className="skip" href="#main">
          跳到正文
        </a>
        <Header />
        <main id="main" className="wrap">
          {children}
        </main>
        <footer className="wrap flex justify-between">
          <span>
            © {new Date().getFullYear()} {site.author}
          </span>
          <a href="/feed.xml">RSS 订阅</a>
        </footer>
      </body>
    </html>
  );
}
