import { supabase } from "../config/supabase.js";

const DEFAULT_NEW_USERS_COUNT = 100;

const NAMES = [
  "Rahul Sharma", "Amit Patel", "Neha Verma",
  "Priya Singh", "Rohit Mehta", "Ankit Shah",
  "Karan Joshi", "Sneha Gupta", "Vikas Jain",
  "Pooja Desai"
];

/**
 * Daily Once Job:
 * 1. Simulates new user registrations once per day
 * 2. Awards initial registration and welcome login points
 */
export const processDailyUserSimulation = async (count = DEFAULT_NEW_USERS_COUNT) => {
  const dayKey = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // e.g. 20261123
  const now = new Date().toISOString();

  // 1. Generate simulated users
  const simulatedUsers = Array.from({ length: count }, (_, i) => ({
    name: NAMES[i % NAMES.length],
    email: `sim_${dayKey}_${i}@dummy.com`,
    is_simulated: true
  }));

  // 2. Upsert users into public.users
  const { data: newUsers, error: userError } = await supabase
    .from("users")
    .upsert(simulatedUsers, { onConflict: "email" })
    .select("id");

  if (userError) throw userError;

  // 3. Generate initial registration and login point events
  const events = [];
  newUsers?.forEach((user) => {
    events.push({
      user_id: user.id,
      points: 100,
      event_type: "registration",
      idempotency_key: `reg_${user.id}`,
      occurred_at: now,
      metadata: { source: "daily_simulation" }
    });

    events.push({
      user_id: user.id,
      points: 10,
      event_type: "login",
      idempotency_key: `login:${dayKey}:${user.id}`,
      occurred_at: now,
      metadata: { source: "daily_simulation" }
    });
  });

  // 4. Upsert events into public.point_events
  const { data: insertedEvents, error: pointsError } = await supabase
    .from("point_events")
    .upsert(events, { onConflict: "idempotency_key", ignoreDuplicates: true })
    .select("id");

  if (pointsError) throw pointsError;

  return {
    success: true,
    dayKey,
    simulatedUsers: newUsers?.length || 0,
    eventsInserted: insertedEvents?.length || 0,
    processedCount: newUsers?.length || 0
  };
};
