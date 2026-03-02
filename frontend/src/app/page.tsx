import Link from "next/link";

const navCards = [
  {
    href: "/tech",
    label: "Tech Stack",
    icon: "⚡",
    desc: "AWS構成・技術スタック・実装実績",
    color: "from-indigo-500/10 to-indigo-500/5",
    border: "hover:border-indigo-500/50",
    tag: "AWS / Next.js / CDK",
  },
  {
    href: "/works",
    label: "Works",
    icon: "🛠",
    desc: "制作物・プロジェクト一覧",
    color: "from-cyan-500/10 to-cyan-500/5",
    border: "hover:border-cyan-500/50",
    tag: "Portfolio",
  },
  {
    href: "/training",
    label: "Training",
    icon: "💪",
    desc: "パーソナルトレーニング申込",
    color: "from-emerald-500/10 to-emerald-500/5",
    border: "hover:border-emerald-500/50",
    tag: "Personal Service",
  },
  {
    href: "/apparel",
    label: "Apparel",
    icon: "👕",
    desc: "オリジナルアパレルブランド",
    color: "from-purple-500/10 to-purple-500/5",
    border: "hover:border-purple-500/50",
    tag: "BASE Store",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-20">
      {/* Hero */}
      <div className="text-center mb-16 animate-slide-up">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-6">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse inline-block" />
          Available for freelance
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4">
          <span className="gradient-text">Full-Stack</span>
          <br />
          <span className="text-text-primary">Engineer</span>
        </h1>

        <p className="text-text-secondary text-lg md:text-xl max-w-xl mx-auto leading-relaxed mt-6">
          AWS × Next.js でスケーラブルなシステムを構築。
          <br />
          パーソナルトレーニングとアパレルも展開中。
        </p>

        <div className="flex flex-wrap gap-2 justify-center mt-8">
          {["AWS", "Next.js", "TypeScript", "Python", "CDK", "DynamoDB"].map(
            (tech) => (
              <span
                key={tech}
                className="px-3 py-1 text-xs font-mono bg-surface border border-border rounded text-text-secondary"
              >
                {tech}
              </span>
            )
          )}
        </div>
      </div>

      {/* Nav cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
        {navCards.map((card, i) => (
          <Link
            key={card.href}
            href={card.href}
            className={`group relative p-6 rounded-xl bg-gradient-to-br ${card.color} border border-border ${card.border} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-slide-up`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <span className="text-xs font-mono text-muted px-2 py-0.5 bg-background/50 rounded">
                {card.tag}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-text-primary mb-1 group-hover:gradient-text transition-all">
              {card.label}
            </h2>
            <p className="text-sm text-text-secondary">{card.desc}</p>
            <div className="absolute bottom-4 right-4 text-muted group-hover:text-primary transition-colors">
              →
            </div>
          </Link>
        ))}
      </div>

      {/* Terminal decoration */}
      <div className="mt-16 w-full max-w-2xl bg-surface border border-border rounded-xl overflow-hidden animate-fade-in">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-background">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
          <span className="ml-2 text-xs font-mono text-muted">terminal</span>
        </div>
        <div className="p-4 font-mono text-sm space-y-1">
          <div>
            <span className="text-primary">~</span>
            <span className="text-text-secondary"> $ </span>
            <span className="text-accent">whoami</span>
          </div>
          <div className="text-text-secondary pl-4">
            Full-Stack Engineer | AWS Architect | Trainer
          </div>
          <div className="mt-2">
            <span className="text-primary">~</span>
            <span className="text-text-secondary"> $ </span>
            <span className="text-accent">cat skills.json</span>
          </div>
          <div className="text-text-secondary pl-4">
            {`{ "cloud": "AWS", "iac": "CDK", "frontend": "Next.js", "db": "DynamoDB" }`}
          </div>
          <div className="mt-2 flex items-center gap-1">
            <span className="text-primary">~</span>
            <span className="text-text-secondary"> $ </span>
            <span className="w-2 h-4 bg-primary/80 inline-block animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
