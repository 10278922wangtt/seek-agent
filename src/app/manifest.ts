import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DeepSeek Agent",
    short_name: "DS Agent",
    description: "可连接 DeepSeek 的工具调用 Agent",
    start_url: "/",
    display: "standalone",
    background_color: "#f3efe6",
    theme_color: "#0f6b5c",
  };
}
