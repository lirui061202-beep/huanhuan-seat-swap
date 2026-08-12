export interface SeatRecordInput {
  type: "swap" | "sell" | "buy";
  fromArea?: string;
  toArea?: string;
  fromSeat?: string;
  toSeat?: string;
  price?: string;
  extra?: string;
  contact: string;
  group?: string;
  note?: string;
  artist: string;
  session: string;
}

export function validateRecord(input: unknown): SeatRecordInput;
export function toDatabaseRecord(input: unknown): SeatRecordInput & { status: "active"; createdAt: number };
export function toPublicRecord(input: unknown): unknown;
export function publicCreatedRecord(input: unknown): unknown;
export function maskContact(value: unknown): string;
export const demoRecords: readonly unknown[];
