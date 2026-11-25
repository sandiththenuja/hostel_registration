export default function StepIndicator({ current, steps }) {
  return (
    <ol className="steps">
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "active" : "todo";
        return (
          <li key={label} className={`step ${state}`}>
            <span className="dot">{n < current ? "✓" : n}</span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}