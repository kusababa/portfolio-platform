import type { Metadata } from "next";
import SectionHeader from "@/components/SectionHeader";
import WorkCard from "@/components/WorkCard";

export const metadata: Metadata = {
  title: "Works",
  description: "制作実績・プロジェクト一覧",
};

const works = [
  {
    id: 1,
    title: "Portfolio Platform",
    description:
      "Next.js + AWS CDK で構築したサーバーレスポートフォリオサイト。S3/CloudFront でのSSG配信、Lambda + DynamoDB でのフォーム処理を実装。",
    tags: ["Next.js", "TypeScript", "AWS CDK", "Lambda", "DynamoDB"],
    image: "/images/works/portfolio.png",
    github: "https://github.com/your-username/portfolio-platform",
    demo: "https://yourdomain.com",
    status: "live" as const,
    year: "2024",
  },
  {
    id: 2,
    title: "Serverless API Backend",
    description:
      "API Gateway + Lambda + DynamoDB で構築したスケーラブルなREST API。CDK によるIaC管理、GitHub Actions でCI/CDを実現。",
    tags: ["Python", "Lambda", "API Gateway", "DynamoDB", "CDK"],
    image: "/images/works/api.png",
    github: "https://github.com/your-username/serverless-api",
    demo: null,
    status: "completed" as const,
    year: "2024",
  },
  {
    id: 3,
    title: "Training Management App",
    description:
      "パーソナルトレーニングの予約・管理システム。フォーム送信から DynamoDB への保存まで一連のフローをサーバーレスで実装。",
    tags: ["Next.js", "Lambda", "DynamoDB", "API Gateway"],
    image: "/images/works/training.png",
    github: null,
    demo: null,
    status: "wip" as const,
    year: "2025",
  },
  {
    id: 4,
    title: "AWS Cost Optimizer",
    description:
      "AWS リソースのコスト分析・最適化提案ツール。CloudWatch メトリクスを取得し、未使用リソースを自動検出してレポートを生成。",
    tags: ["Python", "boto3", "CloudWatch", "Lambda", "S3"],
    image: "/images/works/cost.png",
    github: "https://github.com/your-username/aws-cost-optimizer",
    demo: null,
    status: "completed" as const,
    year: "2024",
  },
];

const statusLabels = {
  live: { label: "Live", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  completed: { label: "Completed", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  wip: { label: "WIP", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
};

export default function WorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionHeader
        tag="Works"
        title="制作実績"
        subtitle="個人開発・業務で手がけたプロジェクトを掲載しています。"
      />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-12">
        {[
          { label: "Total Projects", value: works.length.toString() },
          { label: "AWS Services", value: "7+" },
          { label: "GitHub Repos", value: "10+" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="text-center p-4 bg-surface border border-border rounded-xl"
          >
            <div className="text-2xl font-bold gradient-text">{stat.value}</div>
            <div className="text-xs text-muted mt-1 font-mono">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Works Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {works.map((work, i) => (
          <WorkCard
            key={work.id}
            work={work}
            statusInfo={statusLabels[work.status]}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
