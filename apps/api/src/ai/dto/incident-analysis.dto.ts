export type RecoveryRecommendation =
  | 'RETRY_ORDER_PROCESSING'
  | 'MANUAL_INVESTIGATION';

export interface IncidentAnalysis {
  summary: string;
  likelyCause: string;
  recommendedAction: RecoveryRecommendation;
  reasoning: string;
}