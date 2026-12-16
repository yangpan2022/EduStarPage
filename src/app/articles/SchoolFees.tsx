import { schools, type FeeRange } from "@/lib/schools";

function formatFee(fee: FeeRange | null) {
  if (!fee) return "—";
  const [low, high] = fee;
  return (
    low.toLocaleString("en-SG") +
    (low === high ? "" : "–" + high.toLocaleString("en-SG"))
  );
}

export function SchoolFees({ zh }: { zh: boolean }) {
  const labels = zh
    ? ["幼儿园及小学年费", "中学年费", "首年估算（所有学段）"]
    : ["Early years / primary", "Secondary", "First year (all stages)"];
  return (
    <div className="guide">
      <table className="fee-list">
        <caption>
          {zh
            ? "按中学年费起价排序，单位为新元"
            : "Sorted by starting annual secondary fees · SGD"}
        </caption>
        <thead>
          <tr>
            <th scope="col">{zh ? "学校" : "School"}</th>
            {labels.map((label) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...schools]
            .sort((a, b) => a.secondary[0] - b.secondary[0])
            .map((s) => (
              <tr key={s.site}>
                <th scope="row">
                  <a href={"https://" + s.site}>{s.name}</a>
                </th>
                {[s.primary, s.secondary, s.total].map((fee, i) => (
                  <td key={labels[i]}>
                    <span aria-hidden="true">{labels[i]}</span>
                    {formatFee(fee)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
