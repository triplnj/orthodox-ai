export interface Pg90ReviewableCandidate {
  pgVolume: number;
  archiveIdentifier: string;
  scanPage: number;
  originalText: string;
  authorName: string;
  candidateWorkTitles: string[];
}
export type Pg90ReviewedAdmission =
  | Readonly<{ decision: 'DENY'; reason: string }>
  | Readonly<{ decision: 'ALLOW'; pgReference: { pdfPage: number; pgLeft: number; pgRight: number }; workTitle: string }>;
export function pg90TextSha256(text: string | null | undefined): string | null;
export function authorizeReviewedPg90Passage(candidate: Pg90ReviewableCandidate | null | undefined): Pg90ReviewedAdmission;
export function approvedPg90PassageCount(): number;
export function selectAdmittedLivePgMatches<T extends { pgVolume: number }>(matches: T[] | null | undefined, limit?: number): T[];
