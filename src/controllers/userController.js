import { supabase } from "../config/supabase.js";
import { redis } from "../config/redis.js";
import { sendError, sendResponse } from "../utils/response.js";

/**
 * Fetch paginated users from public.users (cached in Redis for 60s)
 */
export const getUsers = async (req, res, next) => {
  try {
    /** @type {import("zod").infer<typeof import("../validators/userValidator.js").getUsersQuerySchema>} */
    const { page, limit } = req.validated.query;
    const cacheKey = `users:list:page=${page}:limit=${limit}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return sendResponse(res, 200, "fetched user list", JSON.parse(cached));
      }
    } catch (cacheErr) {
      console.error("Redis get error:", cacheErr.message);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data: userData, error: userError, count } = await supabase
      .from("users")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);

    if (userError) {
      return sendError(res, 500, userError.message);
    }

    const total = count ?? 0;
    const totalPages = Math.ceil(total / limit);
    const payload = {
      users: userData,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };

    try {
      await redis.set(cacheKey, JSON.stringify(payload), "EX", 60);
    } catch (cacheErr) {
      console.error("Redis set error:", cacheErr.message);
    }

    return sendResponse(res, 200, "fetched user list", payload);
  } catch (err) {
    next(err);
  }
};

/**
 * Fetch a single user's details + point events + total points (cached in Redis for 300s)
 */
export const getUserDetails = async (req, res, next) => {
  try {
    /** @type {import("zod").infer<typeof import("../validators/userValidator.js").getUserParamsSchema>} */
    const { id } = req.validated.params;
    const cacheKey = `user:${id}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return sendResponse(res, 200, "User details fetched successfully", JSON.parse(cached));
      }
    } catch (cacheErr) {
      console.error("Redis get error:", cacheErr.message);
    }

    const [
      { data: user, error: userError },
      { data: pointEvents, error: pointsError }
    ] = await Promise.all([
      supabase.from("users").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("point_events")
        .select("id, points, event_type, occurred_at, metadata")
        .eq("user_id", id)
        .order("occurred_at", { ascending: false })
    ]);

    if (userError) {
      return sendError(res, 500, userError.message);
    }

    if (pointsError) {
      return sendError(res, 500, pointsError.message);
    }

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    const events = pointEvents || [];
    const totalPoints = events.reduce((sum, event) => sum + event.points, 0);

    const payload = {
      ...user,
      totalPoints,
      pointEvents: events
    };

    try {
      await redis.set(cacheKey, JSON.stringify(payload), "EX", 300);
    } catch (cacheErr) {
      console.error("Redis set error:", cacheErr.message);
    }

    return sendResponse(res, 200, "User details fetched successfully", payload);
  } catch (err) {
    next(err);
  }
};
