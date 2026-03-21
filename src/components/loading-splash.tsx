export function LoadingSplash() {
  return (
    <main className="loading-screen numeric-ui" aria-label="7:77">
      <div className="loading-field" aria-hidden="true">
        <span className="loading-field-line loading-field-line-left" />
        <span className="loading-field-line loading-field-line-right" />
      </div>

      <section className="loading-glass" aria-live="polite">
        <div className="loading-orbit" aria-hidden="true">
          <span className="loading-ring loading-ring-outer" />
          <span className="loading-ring loading-ring-middle" />
          <span className="loading-ring loading-ring-inner" />
          <span className="loading-core-dot" />
        </div>

        <div className="loading-mark-stack">
          <span className="loading-mark-halo" aria-hidden="true">
            7:77
          </span>
          <strong className="loading-mark">7:77</strong>
        </div>

        <div className="loading-sequence" aria-hidden="true">
          <span>0/1</span>
          <span>7/7</span>
          <span>7:7:7</span>
        </div>
      </section>
    </main>
  );
}
