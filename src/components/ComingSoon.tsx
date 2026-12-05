interface ComingSoonProps {
  title: string;
  hint: string;
  icon: string;
}

/** Tela em construção: mantém navegação coerente enquanto as tasks avançam. */
export function ComingSoon({ title, hint, icon }: ComingSoonProps) {
  return (
    <section>
      <h1 className="page-title">{title}</h1>
      <p className="page-sub">{hint}</p>
      <div className="empty-state">
        <i className={icon} />
        <p>Esta tela chega nas próximas etapas.</p>
      </div>
    </section>
  );
}
