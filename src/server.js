import "dotenv/config";

import app from "./app.js";
// import { initCronJobs } from "./cron/index.js";

// Initialize cron orchestrator (commented out for now)
// initCronJobs();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
