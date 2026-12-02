import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

/** @type {import("@supabase/supabase-js").SupabaseClient<import("../types/database.types.js").Database>} */
export const supabase = createClient(supabaseUrl, supabaseKey);
