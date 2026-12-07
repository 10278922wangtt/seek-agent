import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-4xl text-ink">页面不存在</h1>
        <Link href="/" className="mt-4 inline-block text-sea underline-offset-2 hover:underline">
          回到首页
        </Link>
      </div>
    </main>
  );
}
