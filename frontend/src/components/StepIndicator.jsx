export default function StepIndicator({ current, steps }) {
  return (
    <ol className="flex items-center gap-2 md:gap-4 mb-6 select-none">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <div
              className={[
                "flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold transition-all duration-300",
                done   ? "bg-emerald-500 text-white shadow-md shadow-emerald-200" :
                active ? "bg-brand-600 text-white shadow-md shadow-brand-200 scale-110" :
                         "bg-slate-200 text-slate-500",
              ].join(" ")}
            >
              {done ? "✓" : n}
            </div>
            <span
              className={[
                "text-sm font-medium transition-colors",
                active ? "text-brand-700" : done ? "text-emerald-700" : "text-slate-400",
              ].join(" ")}
            >
              {label}
            </span>
            {i < steps.length - 1 && (
              <div className={[
                "hidden sm:block h-0.5 w-10 rounded transition-colors",
                done ? "bg-emerald-400" : "bg-slate-200",
              ].join(" ")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}