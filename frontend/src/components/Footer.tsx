export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border mt-auto">
      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="font-mono text-xs text-muted">
          © {year}{" "}
          <span className="text-text-secondary">Your Name</span>. Built with
          Next.js + AWS.
        </div>
        <div className="flex items-center gap-4 text-xs text-muted">
          <a
            href="https://github.com/your-username"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-secondary transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://your-store.base.shop"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-secondary transition-colors"
          >
            BASE Store
          </a>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Hosted on AWS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
