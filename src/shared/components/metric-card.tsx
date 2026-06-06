interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  tone?: 'default' | 'accent' | 'success';
}

export function MetricCard({ label, value, detail, tone = 'default' }: MetricCardProps) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}
