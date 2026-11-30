import { supabase } from "../config/supabase.js";

/**
 * Wraps a cron job with automatic lifecycle logging into public.cron_job_logs
 *
 * @param {string} jobName - Identifier of the cron job
 * @param {Function} jobFn - Async function performing the work, returning result with processedCount
 * @returns {Promise<any>} Result of jobFn
 */
export const withCronLogging = async (jobName, jobFn) => {
  let logId = null;

  try {
    console.log(`[Cron: ${jobName}] Starting job...`);

    // 1. Record job start in public.cron_job_logs
    const { data: logEntry, error: startError } = await supabase
      .from("cron_job_logs")
      .insert([
        {
          job_name: jobName,
          status: "running",
          started_at: new Date().toISOString()
        }
      ])
      .select("id")
      .single();

    if (startError) {
      console.error(`[Cron: ${jobName}] Failed to create start log:`, startError.message);
    } else {
      logId = logEntry?.id;
    }

    // 2. Execute job logic
    const result = await jobFn();
    const processedCount = result?.processedCount ?? result?.eventsInserted ?? 0;

    // 3. Record job completion in public.cron_job_logs
    if (logId) {
      const { error: completeError } = await supabase
        .from("cron_job_logs")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
          processed_count: processedCount
        })
        .eq("id", logId);

      if (completeError) {
        console.error(`[Cron: ${jobName}] Failed to update completion log:`, completeError.message);
      }
    }

    console.log(`[Cron: ${jobName}] Completed successfully. Processed count: ${processedCount}`);
    return result;
  } catch (error) {
    console.error(`[Cron: ${jobName}] Failed with error:`, error.message || error);

    // 4. Record failure in public.cron_job_logs
    if (logId) {
      await supabase
        .from("cron_job_logs")
        .update({
          status: "failed",
          completed_at: new Date().toISOString(),
          error: error.message || String(error)
        })
        .eq("id", logId);
    }

    throw error;
  }
};
