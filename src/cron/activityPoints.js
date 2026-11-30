import { supabase } from "../config/supabase.js";

const DEFAULT_ACTIVITY_USERS_COUNT = 50;

/**
 * 2-Minute Job:
 * 1. Picks a randomized batch of users
 * 2. Awards random activity points (5 - 100 points)
 */
export const processActivityPoints = async (activityCount = DEFAULT_ACTIVITY_USERS_COUNT) => {
  const now = new Date();
  // Unique key per 2-minute interval to prevent duplicate runs
  const timeKey = now.toISOString().slice(0, 16).replace(/[-T:]/g, "");
  const occurredAt = now.toISOString();

  // 1. Fetch available users
  const { data: users, error: fetchError } = await supabase
    .from("users")
    .select("id")
    .limit(5000);

  if (fetchError) throw fetchError;

  if (!users || users.length === 0) {
    return {
      success: true,
      timeKey,
      activityUsers: 0,
      eventsInserted: 0,
      processedCount: 0
    };
  }

  // 2. Shuffle users to randomly select active participants
  const shuffled = [...users];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const selectedUsers = shuffled.slice(0, Math.min(activityCount, shuffled.length));

  // 3. Award random activity points (5 - 100 points)
  const events = selectedUsers.map((user) => ({
    user_id: user.id,
    points: Math.floor(Math.random() * 96) + 5,
    event_type: "activity",
    idempotency_key: `activity:${timeKey}:${user.id}`,
    occurred_at: occurredAt,
    metadata: { source: "activity_cron_2min" }
  }));

  // 4. Upsert into public.point_events
  const { data: insertedEvents, error: pointsError } = await supabase
    .from("point_events")
    .upsert(events, { onConflict: "idempotency_key", ignoreDuplicates: true })
    .select("id");

  if (pointsError) throw pointsError;

  return {
    success: true,
    timeKey,
    activityUsers: selectedUsers.length,
    eventsInserted: insertedEvents?.length || 0,
    processedCount: insertedEvents?.length || 0
  };
};
