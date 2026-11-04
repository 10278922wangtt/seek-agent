import type { Metadata } from "next";
import { ReadingBits } from "@/components/reading-bits";

export const metadata: Metadata = {
  title: "读音碎片 · 日语手帖",
};

export default function BitsPage() {
  return <ReadingBits />;
}
