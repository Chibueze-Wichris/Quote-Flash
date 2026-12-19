import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Sample data a new brokerage gets on creation, so the desk, the pricing
 * engine and the extraction gap-fill all have real rows to work against.
 * Everything is inserted through the caller's session (RLS-enforced).
 */
export async function seedBrokerage(
  supabase: SupabaseClient,
  organizationId: string
): Promise<void> {
  const ruleError = await supabase.from("pricing_rules").insert({
    organization_id: organizationId,
    name: "Default spot rule",
    target_margin_pct: 14.5,
    min_gross_profit: 125,
    approval_threshold: 5000,
    fuel_source: "doe-national",
    priority: 0,
    is_active: true,
  });
  if (ruleError.error) throw new Error(`Seed failed (pricing rule): ${ruleError.error.message}`);

  const lanes = [
    { origin_city: "Chicago", origin_state: "IL", dest_city: "Dallas", dest_state: "TX", equipment: "reefer", miles: 920, carrier_pay: 1886, fuel_per_mile: 0.26, customer_name: "Midwest Cold Storage", quoted_at: "2026-11-14" },
    { origin_city: "Chicago", origin_state: "IL", dest_city: "Dallas", dest_state: "TX", equipment: "reefer", miles: 920, carrier_pay: 1810, fuel_per_mile: 0.26, customer_name: "Midwest Cold Storage", quoted_at: "2026-10-02" },
    { origin_city: "Detroit", origin_state: "MI", dest_city: "Atlanta", dest_state: "GA", equipment: "dry-van", miles: 690, carrier_pay: 1420, fuel_per_mile: 0.24, customer_name: "Great Lakes Packaging", quoted_at: "2026-11-28" },
    { origin_city: "Fresno", origin_state: "CA", dest_city: "Phoenix", dest_state: "AZ", equipment: "reefer", miles: 590, carrier_pay: 1310, fuel_per_mile: 0.27, customer_name: "Sunbelt Produce Co.", quoted_at: "2026-12-01" },
    { origin_city: "Pittsburgh", origin_state: "PA", dest_city: "Houston", dest_state: "TX", equipment: "flatbed", miles: 1620, carrier_pay: 4131, fuel_per_mile: 0.31, customer_name: "Apex Metal Works", quoted_at: "2026-11-19" },
    { origin_city: "Portland", origin_state: "OR", dest_city: "Denver", dest_state: "CO", equipment: "flatbed", miles: 1250, carrier_pay: 2875, fuel_per_mile: 0.29, customer_name: "Cascade Timber Group", quoted_at: "2026-12-05" },
    { origin_city: "Madison", origin_state: "WI", dest_city: "Memphis", dest_state: "TN", equipment: "reefer", miles: 720, carrier_pay: 1560, fuel_per_mile: 0.25, customer_name: "Heartland Dairy", quoted_at: "2026-11-08" },
    { origin_city: "Kansas City", origin_state: "MO", dest_city: "Nashville", dest_state: "TN", equipment: "dry-van", miles: 560, carrier_pay: 1150, fuel_per_mile: 0.24, customer_name: "Heartland Dairy", quoted_at: "2026-10-22" },
    { origin_city: "Newark", origin_state: "NJ", dest_city: "Boston", dest_state: "MA", equipment: "dry-van", miles: 220, carrier_pay: 640, fuel_per_mile: 0.22, customer_name: "Great Lakes Packaging", quoted_at: "2026-12-09" },
    { origin_city: "Atlanta", origin_state: "GA", dest_city: "Miami", dest_state: "FL", equipment: "reefer", miles: 660, carrier_pay: 1490, fuel_per_mile: 0.25, customer_name: "Sunbelt Produce Co.", quoted_at: "2026-11-30" },
    { origin_city: "Los Angeles", origin_state: "CA", dest_city: "Phoenix", dest_state: "AZ", equipment: "dry-van", miles: 370, carrier_pay: 890, fuel_per_mile: 0.28, customer_name: "Sunbelt Produce Co.", quoted_at: "2026-12-11" },
    { origin_city: "Houston", origin_state: "TX", dest_city: "New Orleans", dest_state: "LA", equipment: "flatbed", miles: 350, carrier_pay: 940, fuel_per_mile: 0.26, customer_name: "Apex Metal Works", quoted_at: "2026-11-03" },
  ];
  const laneError = await supabase.from("lane_rates").insert(
    lanes.map((l) => ({ ...l, organization_id: organizationId, source: "sample" }))
  );
  if (laneError.error) throw new Error(`Seed failed (lane rates): ${laneError.error.message}`);

  const history = [
    { customer_name: "Midwest Cold Storage", field_name: "origin", field_value: "Chicago, IL (60609)", occurrences: 14, last_seen_at: "2026-12-10" },
    { customer_name: "Midwest Cold Storage", field_name: "destination", field_value: "Dallas, TX (75201)", occurrences: 9, last_seen_at: "2026-12-04" },
    { customer_name: "Midwest Cold Storage", field_name: "equipment", field_value: "53' Reefer", occurrences: 23, last_seen_at: "2026-12-10" },
    { customer_name: "Great Lakes Packaging", field_name: "equipment", field_value: "53' Dry Van", occurrences: 18, last_seen_at: "2026-12-12" },
    { customer_name: "Sunbelt Produce Co.", field_name: "equipment", field_value: "53' Reefer", occurrences: 11, last_seen_at: "2026-12-11" },
  ];
  const histError = await supabase.from("customer_history").insert(
    history.map((h) => ({ ...h, organization_id: organizationId }))
  );
  if (histError.error) throw new Error(`Seed failed (customer history): ${histError.error.message}`);
}
