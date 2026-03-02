interface SectionHeaderProps {
  tag: string;
  title: string;
  subtitle: string;
}

export default function SectionHeader({ tag, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-12 animate-slide-up">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-muted text-xs font-mono mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
        {tag}
      </div>
      <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">
        {title}
      </h1>
      <p className="text-text-secondary max-w-xl leading-relaxed">{subtitle}</p>
    </div>
  );
}
