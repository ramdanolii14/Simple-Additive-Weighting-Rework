"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { createDefaultWorkspace } from "@/lib/default-data";
import type {
  Alternative,
  Criterion,
  CriterionType,
  SawResponse,
  WorkspaceState
} from "@/lib/types";

const STORAGE_KEY = "saw-rework-workspace-v1";

interface WorkspaceContextValue extends WorkspaceState {
  ready: boolean;
  updateAlternative: (id: string, patch: Partial<Alternative>) => void;
  addAlternative: () => void;
  removeAlternative: (id: string) => void;
  updateCriterion: (id: string, patch: Partial<Criterion>) => void;
  addCriterion: () => void;
  removeCriterion: (id: string) => void;
  updateScore: (alternativeId: string, criterionId: string, value: string) => void;
  setResult: (result: SawResponse) => void;
  clearResult: () => void;
  resetWorkspace: () => void;
  setRequireWeight100: (required: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function makeId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readWorkspace(): WorkspaceState {
  const fallback = createDefaultWorkspace();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw) as Partial<WorkspaceState>;
    if (
      !Array.isArray(saved.criteria) ||
      !Array.isArray(saved.alternatives) ||
      !saved.scores ||
      typeof saved.scores !== "object"
    ) return fallback;

    return {
      criteria: saved.criteria,
      alternatives: saved.alternatives,
      scores: saved.scores,
      lastResult: saved.lastResult ?? null,
      requireWeight100: typeof saved.requireWeight100 === "boolean" ? saved.requireWeight100 : true
    };
  } catch {
    return fallback;
  }
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => createDefaultWorkspace());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setWorkspace(readWorkspace());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  }, [workspace, ready]);

  const updateAlternative = useCallback((id: string, patch: Partial<Alternative>) => {
    setWorkspace((current) => ({
      ...current,
      alternatives: current.alternatives.map((item) => item.id === id ? { ...item, ...patch } : item),
      lastResult: null
    }));
  }, []);

  const addAlternative = useCallback(() => {
    setWorkspace((current) => {
      const id = makeId("alt");
      const nextNumber = current.alternatives.length + 1;
      const scores = { ...current.scores, [id]: {} as Record<string, string> };
      current.criteria.forEach((criterion) => {
        scores[id][criterion.id] = "";
      });
      return {
        ...current,
        alternatives: [...current.alternatives, {
          id,
          code: `A${nextNumber}`,
          name: `Alternatif ${nextNumber}`,
          ecosystem: ""
        }],
        scores,
        lastResult: null
      };
    });
  }, []);

  const removeAlternative = useCallback((id: string) => {
    setWorkspace((current) => {
      const scores = { ...current.scores };
      delete scores[id];
      return {
        ...current,
        alternatives: current.alternatives.filter((item) => item.id !== id),
        scores,
        lastResult: null
      };
    });
  }, []);

  const updateCriterion = useCallback((id: string, patch: Partial<Criterion>) => {
    setWorkspace((current) => ({
      ...current,
      criteria: current.criteria.map((item) => item.id === id ? { ...item, ...patch } : item),
      lastResult: null
    }));
  }, []);

  const addCriterion = useCallback(() => {
    setWorkspace((current) => {
      const id = makeId("criterion");
      const nextNumber = current.criteria.length + 1;
      const scores = { ...current.scores };
      current.alternatives.forEach((alternative) => {
        scores[alternative.id] = { ...(scores[alternative.id] ?? {}), [id]: "" };
      });
      return {
        ...current,
        criteria: [...current.criteria, {
          id,
          name: `Kriteria ${nextNumber}`,
          description: "",
          type: "benefit" as CriterionType,
          weight: 0
        }],
        scores,
        lastResult: null
      };
    });
  }, []);

  const removeCriterion = useCallback((id: string) => {
    setWorkspace((current) => {
      const scores = Object.fromEntries(
        Object.entries(current.scores).map(([alternativeId, values]) => {
          const nextValues = { ...values };
          delete nextValues[id];
          return [alternativeId, nextValues];
        })
      );
      return {
        ...current,
        criteria: current.criteria.filter((item) => item.id !== id),
        scores,
        lastResult: null
      };
    });
  }, []);

  const updateScore = useCallback((alternativeId: string, criterionId: string, value: string) => {
    setWorkspace((current) => ({
      ...current,
      scores: {
        ...current.scores,
        [alternativeId]: {
          ...(current.scores[alternativeId] ?? {}),
          [criterionId]: value
        }
      },
      lastResult: null
    }));
  }, []);

  const setResult = useCallback((result: SawResponse) => {
    setWorkspace((current) => ({ ...current, lastResult: result }));
  }, []);

  const clearResult = useCallback(() => {
    setWorkspace((current) => ({ ...current, lastResult: null }));
  }, []);

  const resetWorkspace = useCallback(() => {
    setWorkspace(createDefaultWorkspace());
  }, []);

  const setRequireWeight100 = useCallback((required: boolean) => {
    setWorkspace((current) => ({ ...current, requireWeight100: required, lastResult: null }));
  }, []);

  const value = useMemo<WorkspaceContextValue>(() => ({
    ...workspace,
    ready,
    updateAlternative,
    addAlternative,
    removeAlternative,
    updateCriterion,
    addCriterion,
    removeCriterion,
    updateScore,
    setResult,
    clearResult,
    resetWorkspace,
    setRequireWeight100
  }), [
    workspace,
    ready,
    updateAlternative,
    addAlternative,
    removeAlternative,
    updateCriterion,
    addCriterion,
    removeCriterion,
    updateScore,
    setResult,
    clearResult,
    resetWorkspace,
    setRequireWeight100
  ]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}
