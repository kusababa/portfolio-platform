import type { Metadata } from "next";
import SectionHeader from "@/components/SectionHeader";

export const metadata: Metadata = {
  title: "Apparel",
  description: "オリジナルアパレルブランド - BASEストア",
};

const products = [
  {
    id: 1,
    name: "Oversized Tee - Black",
    category: "T-Shirt",
    price: "¥5,500",
    desc: "ヘビーウェイトコットン使用。ルーズシルエットで着心地抜群。",
    tag: "Bestseller",
    tagColor: "bg-primary/10 text-primary border-primary/20",
  },
  {
    id: 2,
    name: "Sweatshirt - Ash",
    category: "Tops",
    price: "¥9,800",
    desc: "フレンチテリー生地。ドロップショルダーデザイン。",
    tag: "New",
    tagColor: "bg-accent/10 text-accent border-accent/20",
  },
  {
    id: 3,
    name: "Wide Shorts - Navy",
    category: "Bottoms",
    price: "¥7,700",
    desc: "ストレッチ素材でトレーニングにも日常にも対応。",
    tag: "Limited",
    tagColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  },
  {
    id: 4,
    name: "Logo Cap - White",
    category: "Accessory",
    price: "¥4,400",
    desc: "6パネル構造のクラシックキャップ。刺繍ロゴ入り。",
    tag: null,
    tagColor: "",
  },
];

const concepts = [
  {
    icon: "🖤",
    title: "Minimal",
    desc: "余計なものを削ぎ落としたシンプルなデザイン",
  },
  { icon: "💪", title: "Functional", desc: "日常使いからトレーニングまで対応" },
  {
    icon: "🌿",
    title: "Quality",
    desc: "素材と縫製にこだわったロングライフウェア",
  },
];

export default function ApparelPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <SectionHeader
        tag="Apparel"
        title="オリジナルブランド"
        subtitle="ミニマルなデザインと機能性を追求したオリジナルアパレル。"
      />

      {/* Brand concept */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        {concepts.map((c) => (
          <div
            key={c.title}
            className="text-center p-6 bg-surface border border-border rounded-xl"
          >
            <div className="text-3xl mb-3">{c.icon}</div>
            <div className="text-sm font-semibold text-text-primary mb-1">
              {c.title}
            </div>
            <div className="text-xs text-text-secondary">{c.desc}</div>
          </div>
        ))}
      </div>

      {/* Products */}
      <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-6">
        Products
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
        {products.map((product) => (
          <div
            key={product.id}
            className="group p-5 bg-surface border border-border hover:border-primary/30 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
          >
            {/* Image placeholder */}
            <div className="w-full h-48 bg-gradient-to-br from-border to-background rounded-lg mb-4 flex items-center justify-center overflow-hidden">
              <div className="text-4xl opacity-30">👕</div>
            </div>

            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-xs font-mono text-muted mb-1">
                  {product.category}
                </div>
                <div className="text-base font-semibold text-text-primary">
                  {product.name}
                </div>
              </div>
              {product.tag && (
                <span
                  className={`text-xs px-2 py-0.5 rounded border ${product.tagColor} font-mono flex-shrink-0 ml-2`}
                >
                  {product.tag}
                </span>
              )}
            </div>
            <p className="text-sm text-text-secondary mb-3">{product.desc}</p>
            <div className="text-lg font-bold text-text-primary">
              {product.price}
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="text-center py-16 px-4 bg-surface border border-border rounded-2xl">
        <div className="text-4xl mb-4">🛍</div>
        <h2 className="text-2xl font-bold text-text-primary mb-3">
          BASEで購入する
        </h2>
        <p className="text-text-secondary mb-8 max-w-md mx-auto text-sm leading-relaxed">
          全アイテムはBASEオンラインストアで販売中です。
          <br />
          安全な決済と迅速な配送でお届けします。
        </p>

        <a
          href="https://your-store.base.shop"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25 glow-primary"
        >
          <span>BASEストアで購入</span>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
          <span>🔒</span>
          <span>BASE の安全な決済システムを利用しています</span>
        </div>
      </div>
    </div>
  );
}
