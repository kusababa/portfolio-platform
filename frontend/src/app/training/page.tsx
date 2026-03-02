import type { Metadata } from "next";
import SectionHeader from "@/components/SectionHeader";
import TrainingForm from "@/components/TrainingForm";

export const metadata: Metadata = {
  title: "Personal Training",
  description: "パーソナルトレーニング申込・サービス紹介",
};

const plans = [
  {
    name: "体験セッション",
    price: "¥3,000",
    duration: "60分",
    features: [
      "現状のヒアリング",
      "フォームチェック",
      "トレーニングプラン提案",
      "栄養アドバイス（基礎）",
    ],
    recommended: false,
    color: "border-border",
  },
  {
    name: "マンスリープラン",
    price: "¥24,000",
    duration: "月4回",
    features: [
      "週1回 60分セッション",
      "カスタムトレーニングプログラム",
      "食事管理サポート",
      "LINEサポート（無制限）",
      "進捗記録・写真管理",
    ],
    recommended: true,
    color: "border-primary",
  },
  {
    name: "集中プログラム",
    price: "¥50,000",
    duration: "2ヶ月",
    features: [
      "週2回 60分セッション",
      "完全カスタムプログラム",
      "栄養管理フルサポート",
      "体組成測定・分析",
      "24時間LINEサポート",
      "目標達成保証",
    ],
    recommended: false,
    color: "border-accent",
  },
];

const features = [
  { icon: "🎯", title: "目標設定", desc: "体型改善・筋力向上・競技向上など、個々の目標に合わせたプログラム設計" },
  { icon: "📊", title: "科学的アプローチ", desc: "スポーツ科学に基づいたトレーニング理論と栄養学で最大の効果を追求" },
  { icon: "📱", title: "オンラインサポート", desc: "LINEでの食事記録確認・フォームチェック動画レビューで日々をサポート" },
  { icon: "🏆", title: "実績", desc: "累計50名以上のトレーニング指導経験。ダイエット成功率95%以上" },
];

export default function TrainingPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionHeader
        tag="Personal Training"
        title="パーソナルトレーニング"
        subtitle="科学的根拠に基づいたプログラムで、あなたの理想の体へ。"
      />

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-16">
        {features.map((f) => (
          <div
            key={f.title}
            className="flex gap-4 p-5 bg-surface border border-border rounded-xl hover:border-primary/30 transition-colors"
          >
            <span className="text-2xl flex-shrink-0">{f.icon}</span>
            <div>
              <h3 className="text-sm font-semibold text-text-primary mb-1">
                {f.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {f.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Plans */}
      <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-6">
        Plans & Pricing
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative p-6 bg-surface border-2 ${plan.color} rounded-xl transition-all duration-200 hover:-translate-y-1`}
          >
            {plan.recommended && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-primary text-white text-xs font-mono rounded-full">
                Recommended
              </div>
            )}
            <div className="mb-4">
              <div className="text-sm text-text-secondary font-mono mb-1">
                {plan.name}
              </div>
              <div className="text-3xl font-bold text-text-primary">
                {plan.price}
              </div>
              <div className="text-xs text-muted mt-1">{plan.duration}</div>
            </div>
            <ul className="space-y-2">
              {plan.features.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2 text-sm text-text-secondary"
                >
                  <span className="text-emerald-400 mt-0.5 flex-shrink-0">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Contact Form */}
      <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-6">
        Application Form
      </h2>
      <TrainingForm />
    </div>
  );
}
