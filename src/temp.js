import 'dotenv/config';
import { runDailyUserSimulation, runActivityPoints } from "./cron/index.js";

console.log("--- Testing Daily User Simulation ---");
const dailyRes = await runDailyUserSimulation();
console.log("Daily result:", dailyRes);

console.log("\n--- Testing 2-Minute Activity Points ---");
const activityRes = await runActivityPoints();
console.log("Activity result:", activityRes);
