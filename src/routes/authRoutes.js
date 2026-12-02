import express from "express";
import {
  registry,
  ApiResponseSchema,
  ErrorResponseSchema
} from "../config/swagger.js";
import { registerSchema, loginSchema } from "../validators/authValidator.js";
import { validate } from "../middleware/validateMiddleware.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { register, login, getMe } from "../controllers/authController.js";

const router = express.Router();

registry.registerPath({
  method: "post",
  path: "/api/auth/register",
  tags: ["Auth"],
  summary: "Register a new user",
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: registerSchema }
      }
    }
  },
  responses: {
    201: {
      description: "User registered successfully",
      content: { "application/json": { schema: ApiResponseSchema } }
    },
    400: {
      description: "Validation or registration error",
      content: { "application/json": { schema: ErrorResponseSchema } }
    }
  }
});
router.post("/register", validate({ body: registerSchema }), register);

registry.registerPath({
  method: "post",
  path: "/api/auth/login",
  tags: ["Auth"],
  summary: "Log in an existing user",
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: loginSchema }
      }
    }
  },
  responses: {
    200: {
      description: "Login successful",
      content: { "application/json": { schema: ApiResponseSchema } }
    },
    401: {
      description: "Invalid credentials",
      content: { "application/json": { schema: ErrorResponseSchema } }
    }
  }
});
router.post("/login", validate({ body: loginSchema }), login);

registry.registerPath({
  method: "get",
  path: "/api/auth/me",
  tags: ["Auth"],
  summary: "Get current authenticated user profile",
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "User profile retrieved successfully",
      content: { "application/json": { schema: ApiResponseSchema } }
    },
    401: {
      description: "Unauthorized - missing or invalid token",
      content: { "application/json": { schema: ErrorResponseSchema } }
    }
  }
});
router.get("/me", authenticate, getMe);

export default router;
