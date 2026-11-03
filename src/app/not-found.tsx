import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16">
      <p className="font-serif text-5xl text-primary">四</p>
      <h1 className="mt-3 font-serif text-3xl">这一页不在十二周里</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        周次只从 1 到 12。回到今天的一页，从下一课继续。
      </p>
      <Link href="/" className="mt-6 inline-block text-sm text-primary">
        回今日
      </Link>
    </div>
  );
}
