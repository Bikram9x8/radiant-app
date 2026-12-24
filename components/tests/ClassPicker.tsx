import Link from "next/link";
import { CLASS_BAND_LABEL, CLASS_BANDS, classPath } from "@/lib/tests/class-tests/shared";
import s from "@/components/career-test/career.module.css";
import t from "./tests.module.css";

// "Tests for Class 5–10" on the /tests hub: one button per class group, each leading to that group's three tests
// (/tests/class/<band>). The hub renders it only while the class tests are switched on.
export default function ClassPicker() {
  return (
    <div className={`${s.card} ${t.practice}`} aria-labelledby="class-tests">
      <div>
        <h2 id="class-tests">Tests for Class 5–10</h2>
        <p>An aptitude test, a reasoning skills test and a personality activity for your class.</p>
      </div>
      <div className={s.choices} role="group" aria-label="Choose your class">
        {CLASS_BANDS.map((b) => (
          <Link key={b} href={classPath(b)} className={`${s.choice} ${t.classChip}`}>
            {CLASS_BAND_LABEL[b]}
          </Link>
        ))}
      </div>
    </div>
  );
}
