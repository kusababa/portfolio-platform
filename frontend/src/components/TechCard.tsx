interface TechCardProps {
  name: string;
  level: number;
  note: string;
}

export default function TechCard({ name, level, note }: TechCardProps) {
  return (
    <div className="p-4 bg-surface border border-border hover:border-primary/30 rounded-lg transition-all duration-200 group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-text-primary font-mono">
          {name}
        </span>
        <span className="text-xs text-muted">{level}%</span>
      </div>
      <div className="w-full h-1.5 bg-border rounded-full overflow-hidden mb-2">
        <div
          className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
          style={{ width: `${level}%` }}
        />
      </div>
      <div className="text-xs text-muted">{note}</div>
    </div>
  );
}
