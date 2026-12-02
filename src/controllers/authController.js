import { supabase } from "../config/supabase.js";
import { supabaseAuth } from "../config/supabaseAuth.js";
import { sendResponse, sendError } from "../utils/response.js";

/**
 * Register a new user
 * 1. Creates auth credentials in Supabase Auth
 * 2. Creates application user profile in public.users
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.validated.body;

    // Create auth account
    const { data: authData, error: authError } = await supabaseAuth.auth.signUp({
      email,
      password,
      options: {
        data: { name }
      }
    });

    if (authError) {
      return sendError(res, 400, authError.message);
    }

    // Persist user record in public.users
    const { data: userData, error: userError } = await supabase
      .from("users")
      .insert([
        {
          auth_user_id: authData.user?.id,
          name,
          email
        }
      ])
      .select()
      .single();

    if (userError) {
      return sendError(res, 500, userError.message);
    }

    return sendResponse(res, 201, "User registered successfully", {
      user: userData,
      session: authData.session
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Authenticate existing user with email and password
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;

    const { data: authData, error: authError } =
      await supabaseAuth.auth.signInWithPassword({
        email,
        password
      });

    if (authError) {
      return sendError(res, 401, authError.message);
    }

    // Fetch user profile from public.users table
    const { data: userProfile } = await supabase
      .from("users")
      .select("*")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    return sendResponse(res, 200, "Login successful", {
      user: userProfile || authData.user,
      session: authData.session
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current authenticated user profile
 */
export const getMe = async (req, res, next) => {
  try {
    const { data: userProfile, error } = await supabase
      .from("users")
      .select("*")
      .eq("auth_user_id", req.user.id)
      .single();

    if (error || !userProfile) {
      return sendError(res, 404, "User profile not found");
    }

    return sendResponse(res, 200, "User profile retrieved successfully", userProfile);
  } catch (error) {
    next(error);
  }
};
