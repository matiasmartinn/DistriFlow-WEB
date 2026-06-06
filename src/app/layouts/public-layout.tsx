import { Outlet } from 'react-router-dom';

export function PublicLayout() {
  return (
    <main className="public-shell">
      <section className="public-brand-panel">
        <div className="brand-mark">DF</div>
        <div>
          <p className="eyebrow">DistriFlow</p>
          <h1>Pedidos claros. Stock real. Un equipo conectado.</h1>
          <p>
            La base operativa para distribuidoras y preventistas que necesitan trabajar con datos
            simples y confiables.
          </p>
        </div>
      </section>
      <section className="public-content">
        <Outlet />
      </section>
    </main>
  );
}
