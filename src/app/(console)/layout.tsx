import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Provider } from "./provider";
import "./admin.css";
export const metadata = {
  title: "写作后台",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AntdRegistry>
          <Provider>{children}</Provider>
        </AntdRegistry>
      </body>
    </html>
  );
}
