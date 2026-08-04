import {
  CheckCircle2,
  CircleSlash2,
  Database,
  ExternalLink,
  FlaskConical,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const implemented = [
  "Typed source, provider, fixture, execution, approval, receipt, and handoff contracts",
  "Strict commands plus deterministic source, restricted-field, adapter, original-bound duplicate, and indeterminate-state policies",
  "Fixture-backed API boundary with zero provider and model calls",
  "Ephemeral server session evidence, hash-chained receipts, open-case reconciliation, exact-hash reviewer simulation, and derived handoff bundle",
  "Responsive keyboard-operable workflow with explicit populated, blocked, and recovery states",
];

const proposed = [
  "Supabase persistence, authentication, tenant isolation, and RLS",
  "Live provider credentials, webhooks, network calls, or production mutations",
  "Runtime AI mapping assistance or model evaluation",
  "Compliance certification, customer deployment, commercial validation, pricing, demand, revenue, or outcomes",
];

export default function ProofPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6" id="main-content">
      <Badge tone="info">Evidence boundary</Badge>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
        What this repository proves—and what it does not
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">
        The lab is a real, runnable deterministic vertical using synthetic data.
        It proves implementation discipline and failure handling. It does not
        prove provider access, customer demand, commercial outcomes, employer
        affiliation, or production readiness.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CheckCircle2
              aria-hidden="true"
              className="size-7 text-emerald-300"
            />
            <h2 className="text-xl font-semibold text-white">
              Implemented in this repository
            </h2>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-6 text-slate-300">
              {implemented.map((item) => (
                <li className="flex gap-3" key={item}>
                  <span aria-hidden="true" className="text-emerald-300">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CircleSlash2
              aria-hidden="true"
              className="size-7 text-amber-200"
            />
            <h2 className="text-xl font-semibold text-white">
              Proposed or explicitly absent
            </h2>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-6 text-slate-300">
              {proposed.map((item) => (
                <li className="flex gap-3" key={item}>
                  <span aria-hidden="true" className="text-amber-200">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <FlaskConical aria-hidden="true" className="size-6 text-cyan-200" />
            <h2 className="font-semibold text-white">
              Synthetic fixture policy
            </h2>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-slate-400">
              Every executable payload is fabricated for testing and labeled
              synthetic. Restricted field controls scan names without persisting
              values.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Database aria-hidden="true" className="size-6 text-cyan-200" />
            <h2 className="font-semibold text-white">Persistence decision</h2>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-slate-400">
              The implemented slice uses ephemeral in-process session state, so
              no durable database table or RLS claim exists. A future
              persistence slice must add Supabase RLS to every table before use.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <ExternalLink aria-hidden="true" className="size-6 text-cyan-200" />
            <h2 className="font-semibold text-white">Provider semantics</h2>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-6 text-slate-400">
            <a
              className="block text-cyan-200 underline decoration-cyan-400/40 underline-offset-4"
              href="https://docs.stripe.com/api/idempotent_requests"
            >
              Official idempotency reference
            </a>
            <a
              className="block text-cyan-200 underline decoration-cyan-400/40 underline-offset-4"
              href="https://docs.stripe.com/webhooks"
            >
              Official webhook reference
            </a>
            <p>No Stripe SDK or account is used.</p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
