"use client";
import { ConfigProvider, App } from "antd";
import zhCN from "antd/locale/zh_CN";
export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      locale={zhCN}
      button={{ autoInsertSpace: false }}
      theme={{
        token: {
          colorPrimary: "#35654e",
          colorLink: "#35654e",
          borderRadius: 10,
          fontSize: 15,
        },
      }}
    >
      <App>{children}</App>
    </ConfigProvider>
  );
}
