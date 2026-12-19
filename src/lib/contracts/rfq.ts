import { z } from "zod";

/**
 * The one contract that threads extraction → pricing → database → UI.
 * Every field is a { value, confidence, source } triple, and a draft with
 * blocking gaps is structurally incapable of reaching the pricing engine.
 */

export const FIELD_SOURCES = ["email", "history", "manual", "spreadsheet"] as const;
export const fieldSourceSchema = z.enum(FIELD_SOURCES);
export type FieldSource = z.infer<typeof fieldSourceSchema>;

export const BLOCKING_FIELDS = ["origin", "destination", "equipment", "pickup_date"] as const;
export const blockingFieldSchema = z.enum(BLOCKING_FIELDS);
export type BlockingField = (typeof BLOCKING_FIELDS)[number];

export function field<T extends z.ZodTypeAny>(value: T) {
  return z.object({
    value: value.nullable(),
    confidence: z.number().min(0).max(1),
    source: fieldSourceSchema,
  });
}

export type ExtractedField<T> = {
  value: T | null;
  confidence: number;
  source: FieldSource;
};

export const locationSchema = z.object({
  city: z.string(),
  state: z.string(),
  zip: z.string().nullable(),
});
export type Location = z.infer<typeof locationSchema>;

export const rfqFieldsSchema = z.object({
  shipper_name: field(z.string()),
  origin: field(locationSchema),
  destination: field(locationSchema),
  equipment: field(z.string()),
  pickup_date: field(z.string()),
  weight_lbs: field(z.number().int().positive()),
  pallets: field(z.number().int().positive()),
  special_requirements: field(z.string()),
});
export type RfqFields = z.infer<typeof rfqFieldsSchema>;
export type RfqFieldKey = keyof RfqFields;

export function missingBlockingFields(fields: RfqFields): BlockingField[] {
  const missing: BlockingField[] = [];
  if (!fields.origin.value) missing.push("origin");
  if (!fields.destination.value) missing.push("destination");
  if (!fields.equipment.value) missing.push("equipment");
  if (!fields.pickup_date.value) missing.push("pickup_date");
  return missing;
}

/** Structurally blocked: gaps is required and non-empty. */
export const blockedRfqDraftSchema = z.object({
  status: z.literal("blocked"),
  gaps: z.array(blockingFieldSchema).min(1),
  fields: rfqFieldsSchema,
});

/** Structurally ready: the gaps field does not exist on this variant. */
export const readyRfqDraftSchema = z.object({
  status: z.literal("ready"),
  fields: rfqFieldsSchema,
});

export const rfqDraftSchema = z.discriminatedUnion("status", [
  blockedRfqDraftSchema,
  readyRfqDraftSchema,
]);
export type RfqDraft = z.infer<typeof rfqDraftSchema>;
export type BlockedRfqDraft = z.infer<typeof blockedRfqDraftSchema>;
export type ReadyRfqDraft = z.infer<typeof readyRfqDraftSchema>;

export function toDraft(fields: RfqFields): RfqDraft {
  const gaps = missingBlockingFields(fields);
  return gaps.length > 0 ? { status: "blocked", gaps, fields } : { status: "ready", fields };
}

/**
 * What the deterministic pricing engine accepts: a ready draft, never a blocked one.
 * Call this at the seam so a blocked draft fails loudly instead of pricing garbage.
 */
export type PricableLoad = ReadyRfqDraft;

export function assertPricable(draft: RfqDraft): asserts draft is PricableLoad {
  if (draft.status !== "ready") {
    throw new Error(
      `Cannot price an RFQ with blocking gaps: ${draft.gaps.join(", ")}`
    );
  }
}
