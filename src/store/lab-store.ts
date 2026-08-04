"use client";

import { create } from "zustand";

import type { ExecutionReport } from "@/domain/schemas";

interface SimpleDecision {
  decision: string;
  state: string;
  reasons: string[];
  approvalDigest?: string;
  bundleDigest?: string;
  bundle?: Record<string, unknown>;
}

interface LabState {
  sessionId: string;
  reports: ExecutionReport[];
  approval: SimpleDecision | null;
  handoff: SimpleDecision | null;
  pending: string | null;
  error: string | null;
  addReport: (report: ExecutionReport) => void;
  setApproval: (approval: SimpleDecision) => void;
  setHandoff: (handoff: SimpleDecision) => void;
  setPending: (pending: string | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useLabStore = create<LabState>((set) => ({
  sessionId: crypto.randomUUID(),
  reports: [],
  approval: null,
  handoff: null,
  pending: null,
  error: null,
  addReport: (report) =>
    set((state) => ({ reports: [...state.reports, report], error: null })),
  setApproval: (approval) => set({ approval, error: null }),
  setHandoff: (handoff) => set({ handoff, error: null }),
  setPending: (pending) => set({ pending }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      sessionId: crypto.randomUUID(),
      reports: [],
      approval: null,
      handoff: null,
      pending: null,
      error: null,
    }),
}));
