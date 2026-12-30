import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["@libsql/client"],
  // Bản gọn để đưa lên máy chủ, chỉ bật khi GitHub Actions build.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
};

export default config;
