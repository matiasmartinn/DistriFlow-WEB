interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Cargando datos...' }: LoadingStateProps) {
  return (
    <div className="state-panel" role="status">
      <span className="spinner" />
      <p>{label}</p>
    </div>
  );
}
