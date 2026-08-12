export type SeatPlanSourceKind = "published-plan" | "fan-reference" | "fare-fallback";
export type SeatPlanLayout = "arena" | "stadium";
export type SeatEvidenceLevel = "official-map" | SeatPlanSourceKind;
export type SeatRenderMode = "spatial-reference" | "tier-only" | "fare-only";

export type SeatZone = {
  value: string;
  label: string;
  group: string;
  sector: "center" | "floor" | "east" | "north" | "west";
  position: number;
};

export type SeatPlan = {
  sourceKind: SeatPlanSourceKind;
  evidenceLevel: SeatEvidenceLevel;
  renderMode: SeatRenderMode;
  stagePosition?: "top";
  sourceLabel: string;
  sourceUrl: string | null;
  layout: SeatPlanLayout;
  stageLabel: string;
  zones: SeatZone[];
};

export const seatPlans: Record<string, SeatPlan>;
export function getSeatPlan(eventId: string): SeatPlan | null;
export function isSeatZone(eventId: string, value: string): boolean;
