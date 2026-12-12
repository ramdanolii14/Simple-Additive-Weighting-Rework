export type CriterionType = "benefit" | "cost";

export interface Criterion {
  id: string;
  name: string;
  description: string;
  type: CriterionType;
  weight: number;
}

export interface Alternative {
  id: string;
  name: string;
  code: string;
  ecosystem: string;
}

export interface WorkspaceState {
  criteria: Criterion[];
  alternatives: Alternative[];
  scores: Record<string, Record<string, string>>;
  lastResult: SawResponse | null;
  requireWeight100: boolean;
}

export interface WeightResult {
  criterion_id: string;
  name: string;
  weight: number;
  normalized_weight: number;
}

export interface MatrixRow {
  alternative_id: string;
  name: string;
  values: number[];
}

export interface RankedResult {
  rank: number;
  alternative_id: string;
  alternative_name: string;
  normalized_scores: number[];
  weighted_scores: number[];
  final_score: number;
}

export interface SawResponse {
  normalized_weights: WeightResult[];
  criteria_ranges: Array<{
    criterion_id: string;
    min_value: number;
    max_value: number;
  }>;
  decision_matrix: MatrixRow[];
  normalization_matrix: MatrixRow[];
  weighted_matrix: MatrixRow[];
  results: RankedResult[];
}
