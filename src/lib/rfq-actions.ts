import { createClient } from "@/lib/supabase/client";
import { toDraft } from "@/lib/contracts/rfq";
import { extractRfqFields, pickupDateToIso } from "@/lib/extract/heuristic";

export type CreateRfqResult =
  | { ok: true; id: string; number: number; status: string; gaps: string[] }
  | { ok: false; error: string };

/**
 * Runs in the browser against Supabase with the user's session (RLS enforced).
 * The sandbox cannot reach supabase.co, so no server-side variant exists.
 */
export async function createRfqFromEmail(rawText: string): Promise<CreateRfqResult> {
  const text = rawText.trim();
  if (text.length < 20) {
    return { ok: false, error: "Paste the full shipper email (at least a couple of lines)." };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Your session expired — sign in again." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();
  const orgId = profile?.organization_id;
  if (!orgId) return { ok: false, error: "No brokerage on this account yet." };

  const fields = extractRfqFields(text);
  const draft = toDraft(fields);
  const gaps = draft.status === "blocked" ? draft.gaps : [];

  const { data: rfq, error } = await supabase
    .from("rfqs")
    .insert({
      organization_id: orgId,
      created_by: user.id,
      status: draft.status === "blocked" ? "missing_info" : "draft",
      source_kind: "email",
      raw_text: text,
      shipper_name: fields.shipper_name.value,
      origin_city: fields.origin.value?.city ?? null,
      origin_state: fields.origin.value?.state ?? null,
      origin_zip: fields.origin.value?.zip ?? null,
      dest_city: fields.destination.value?.city ?? null,
      dest_state: fields.destination.value?.state ?? null,
      dest_zip: fields.destination.value?.zip ?? null,
      equipment: fields.equipment.value,
      pickup_date: pickupDateToIso(fields.pickup_date.value),
      weight_lbs: fields.weight_lbs.value,
      pallets: fields.pallets.value,
      special_requirements: fields.special_requirements.value,
      blocking_gaps: gaps,
      extraction: { fields, provider: "heuristic-baseline", version: 1 },
    })
    .select("id, number, status")
    .single();

  if (error || !rfq) {
    return { ok: false, error: error?.message ?? "Could not save the RFQ." };
  }

  return {
    ok: true,
    id: rfq.id,
    number: rfq.number,
    status: rfq.status,
    gaps,
  };
}
