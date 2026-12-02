import express from "express";
import { supabase } from "../config/supabase.js";
import {
  registry,
  ApiResponseSchema,
  ErrorResponseSchema
} from "../config/swagger.js";

const router = express.Router();

registry.registerPath({
  method: "get",
  path: "/api/test/connection",
  tags: ["Test"],
  summary: "Test database connection to Supabase",
  responses: {
    200: {
      description: "Supabase connection successful",
      content: { "application/json": { schema: ApiResponseSchema } }
    },
    500: {
      description: "Database connection failed",
      content: { "application/json": { schema: ErrorResponseSchema } }
    }
  }
});
router.get("/connection", async (req, res) => {
  try {
    const { data, error } = await supabase.from("users").select("*").limit(1);

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: "Supabase connected successfully",
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
