import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="font-mono text-6xl font-bold gradient-text mb-4">404</div>
      <h1 className="text-xl font-semibold text-text-primary mb-2">
        Page Not Found
      </h1>
      <p className="text-text-secondary text-sm mb-8">
        お探しのページは見つかりませんでした。
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-colors"
      >
        ← ホームへ戻る
      </Link>
    </div>
  );
}
