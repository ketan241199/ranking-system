import cron from "node-cron";
import { withCronLogging } from "./cronLogger.js";
import { processDailyUserSimulation } from "./dailyUserSimulation.js";
import { processActivityPoints } from "./activityPoints.js";

/**
 * Manual triggers wrapped with database logging
 */
export const runDailyUserSimulation = () =>
  withCronLogging("daily_user_simulation", processDailyUserSimulation);

export const runActivityPoints = () =>
  withCronLogging("activity_points_2min", processActivityPoints);

// Backward-compatible alias
export const runHourlyPoints = runActivityPoints;

/**
 * Cron Orchestrator:
 * - Daily User Registration: runs once daily at midnight (00:00)
 * - Activity Points System: runs every 2 minutes
 */
export const initCronJobs = () => {
  // 1. Daily once job: Register simulated users at midnight (0 0 * * *)
  cron.schedule("0 0 * * *", async () => {
    try {
      await runDailyUserSimulation();
    } catch (err) {
      console.error("[Cron Scheduler] Daily user simulation failed:", err.message);
    }
  });

  // 2. Activity points job: Award random points every 2 minutes (*/2 * * * *)
  cron.schedule("*/2 * * * *", async () => {
    try {
      await runActivityPoints();
    } catch (err) {
      console.error("[Cron Scheduler] Activity points failed:", err.message);
    }
  });

  console.log("Cron Orchestrator initialized:");
  console.log("  - Daily User Simulation: scheduled daily at midnight (0 0 * * *)");
  console.log("  - Activity Points System: scheduled every 2 minutes (*/2 * * * *)");
};

// Aliases for compatibility
export const scheduleCronJobs = initCronJobs;
export const scheduleHourlyPoints = initCronJobs;
