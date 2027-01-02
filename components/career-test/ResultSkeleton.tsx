import s from "./career.module.css";

// Grey shapes where the result will be, while the browser reads the answers and checks who is logged in
export default function ResultSkeleton() {
  return (
    <section className={`${s.wrap} ${s.result}`} aria-busy="true">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div aria-hidden="true">
        <div className="skel" style={{ width: 170, height: 20 }} />
        <div className="skel" style={{ width: "min(100%, 560px)", height: 56, margin: "14px 0 18px" }} />
        <div className="skel" style={{ maxWidth: 720, height: 18 }} />
        <div className="skel" style={{ maxWidth: 620, height: 18, marginTop: 10 }} />
        <div className={s.grid2}>
          {[0, 1].map((card) => (
            <div key={card} className={s.card}>
              <div className="skel" style={{ width: 150, height: 24, marginBottom: 20 }} />
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <div key={row} className={s.barRow}>
                  <div className="skel" style={{ width: "55%", height: 15, marginBottom: 8 }} />
                  <div className="skel" style={{ height: 12 }} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
