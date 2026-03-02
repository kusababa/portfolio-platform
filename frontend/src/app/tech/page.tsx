import type { Metadata } from "next";
import SectionHeader from "@/components/SectionHeader";
import TechCard from "@/components/TechCard";
import ArchDiagram from "@/components/ArchDiagram";

export const metadata: Metadata = {
  title: "Tech Stack",
  description: "技術スタック・AWS構成・GitHub実績",
};

const techStack = [
  {
    category: "Frontend",
    icon: "🖥",
    items: [
      { name: "Next.js 14", level: 90, note: "App Router / SSG / SSR" },
      { name: "TypeScript", level: 88, note: "Strict mode" },
      { name: "TailwindCSS", level: 85, note: "Utility-first CSS" },
      { name: "React 18", level: 90, note: "Hooks / Suspense" },
    ],
  },
  {
    category: "Cloud / Infrastructure",
    icon: "☁️",
    items: [
      { name: "AWS S3", level: 85, note: "Static hosting / Lifecycle" },
      { name: "CloudFront", level: 80, note: "CDN / OAC / Cache policy" },
      { name: "API Gateway", level: 78, note: "REST / Lambda proxy" },
      { name: "Lambda", level: 82, note: "Python 3.12 / Event-driven" },
      { name: "DynamoDB", level: 75, note: "NoSQL / GSI / TTL" },
      { name: "CDK (TypeScript)", level: 78, note: "IaC / Stack separation" },
    ],
  },
  {
    category: "Backend",
    icon: "⚙️",
    items: [
      { name: "Python 3.12", level: 80, note: "Lambda / boto3" },
      { name: "Node.js", level: 75, note: "CDK / Scripts" },
      { name: "REST API", level: 85, note: "JSON / OpenAPI" },
    ],
  },
  {
    category: "DevOps / Tools",
    icon: "🔧",
    items: [
      { name: "GitHub Actions", level: 80, note: "CI/CD pipeline" },
      { name: "Git", level: 88, note: "Git Flow" },
      { name: "Docker", level: 70, note: "Local dev environment" },
    ],
  },
];

const certifications = [
  { name: "AWS SAA", full: "Solutions Architect Associate", status: "取得済" },
  { name: "AWS DVA", full: "Developer Associate", status: "学習中" },
];

export default function TechPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionHeader
        tag="Tech Stack"
        title="技術スタック"
        subtitle="フロントエンドからAWSインフラまで、フルスタックで対応します。"
      />

      {/* Certifications */}
      <div className="mb-12">
        <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-4">
          AWS Certifications
        </h2>
        <div className="flex flex-wrap gap-3">
          {certifications.map((c) => (
            <div
              key={c.name}
              className="flex items-center gap-3 px-4 py-3 bg-surface border border-border rounded-lg"
            >
              <span className="text-xl">🏅</span>
              <div>
                <div className="text-sm font-semibold text-text-primary">
                  {c.name}
                </div>
                <div className="text-xs text-text-secondary">{c.full}</div>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                  c.status === "取得済"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                }`}
              >
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack Grid */}
      <div className="space-y-10 mb-16">
        {techStack.map((group) => (
          <div key={group.category}>
            <h2 className="flex items-center gap-2 text-sm font-mono text-muted uppercase tracking-widest mb-4">
              <span>{group.icon}</span>
              {group.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {group.items.map((item) => (
                <TechCard key={item.name} {...item} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Architecture Diagram */}
      <div className="mb-12">
        <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-4">
          AWS Architecture
        </h2>
        <ArchDiagram />
      </div>

      {/* GitHub Link */}
      <div className="flex justify-center">
        <a
          href="https://github.com/your-username"
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-3 px-6 py-3 bg-surface border border-border hover:border-primary/50 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
        >
          <svg
            className="w-5 h-5 text-text-secondary group-hover:text-primary transition-colors"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
          </svg>
          <span className="text-text-secondary group-hover:text-primary transition-colors font-mono text-sm">
            github.com/your-username
          </span>
          <span className="text-muted group-hover:text-primary transition-colors">
            →
          </span>
        </a>
      </div>
    </div>
  );
}
