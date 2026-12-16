export interface Pg90MappingEntry {
  pdfPage: number; pgLeft: number; pgRight: number;
  mappingStatus: string; visualAnchorVerified: boolean;
  quotationPermission: string; duplicateGroup?: unknown;
}
export interface Pg90PassageEvidence {
  sourcePdfSha256: string; pageNumber: number;
  authorVerified: boolean; workVerified: boolean; sectionVerified: boolean;
  transcriptIndependentlyVerified: boolean; exactQuotationVerified: boolean;
  rightsCleared: boolean; publicationApproved: boolean;
}
export function evaluatePg90Citation(entry: Pg90MappingEntry | null, evidence: Pg90PassageEvidence | null):
  Readonly<{ decision: 'DENY'; reason: string } | { decision: 'ALLOW'; pdfPage: number; pgLeft: number; pgRight: number }>;
export function provisionalPg90Row(row: Record<string, string>):
  Pg90MappingEntry;
export function isProvisionalPg90LiveMatch(match: { pgVolume: number } | null | undefined): boolean;
export function selectSafeLivePgMatches<T extends {pgVolume: number}>(matches: T[] | null | undefined, limit?: number): T[];
