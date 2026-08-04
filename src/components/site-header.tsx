import { FlaskConical } from "lucide-react";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-800/90 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          className="flex min-h-11 items-center gap-3 rounded-lg font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          href="/"
        >
          <span className="grid size-9 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
            <FlaskConical aria-hidden="true" className="size-5" />
          </span>
          <span>
            <span className="block text-sm text-white">
              Fintech Integration
            </span>
            <span className="block text-xs font-medium text-slate-400">
              Handoff Lab
            </span>
          </span>
        </Link>
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 text-sm"
        >
          <Link
            className="rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/workspace"
          >
            Workspace
          </Link>
          <Link
            className="rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            href="/proof"
          >
            Proof
          </Link>
          <a
            className="hidden rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white sm:block"
            href="https://github.com/shrishmanglik/fintech-integration-handoff-lab"
          >
            Repository
          </a>
        </nav>
      </div>
    </header>
  );
}
