import { CheckCircle2, CircleDashed, ShieldCheck } from "lucide-react";

const steps = ["Qualify", "Contract", "Prove", "Accept", "Hand off"];

export function WorkflowStepper({ completed }: { completed: number }) {
  return (
    <nav aria-label="Integration workflow progress">
      <ol className="grid gap-2 sm:grid-cols-5">
        {steps.map((step, index) => {
          const isComplete = index < completed;
          const isCurrent = index === completed;
          return (
            <li
              aria-current={isCurrent ? "step" : undefined}
              className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${
                isComplete
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                  : isCurrent
                    ? "border-cyan-300/50 bg-cyan-300/10 text-cyan-100"
                    : "border-slate-800 bg-slate-900/50 text-slate-500"
              }`}
              key={step}
            >
              {isComplete ? (
                <CheckCircle2 aria-hidden="true" className="size-4" />
              ) : isCurrent ? (
                <ShieldCheck aria-hidden="true" className="size-4" />
              ) : (
                <CircleDashed aria-hidden="true" className="size-4" />
              )}
              <span>{step}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
