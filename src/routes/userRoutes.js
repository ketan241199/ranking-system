import express from "express";
import {
  registry,
  ApiResponseSchema,
  ErrorResponseSchema
} from "../config/swagger.js";
import {
  getUsersQuerySchema,
  getUserParamsSchema
} from "../validators/userValidator.js";
import { validate } from "../middleware/validateMiddleware.js";
import { getUsers, getUserDetails } from "../controllers/userController.js";

const router = express.Router();

registry.registerPath({
  method: "get",
  path: "/api/users",
  tags: ["Users"],
  summary: "Fetch paginated users from the users table",
  request: {
    query: getUsersQuerySchema
  },
  responses: {
    200: {
      description: "Paginated list of users retrieved successfully",
      content: { "application/json": { schema: ApiResponseSchema } }
    },
    400: {
      description: "Invalid query parameters",
      content: { "application/json": { schema: ErrorResponseSchema } }
    },
    500: {
      description: "Server or database error",
      content: { "application/json": { schema: ErrorResponseSchema } }
    }
  }
});
router.get("/", validate({ query: getUsersQuerySchema }), getUsers);

registry.registerPath({
  method: "get",
  path: "/api/users/{id}",
  tags: ["Users"],
  summary: "Fetch a single user's details by ID",
  request: {
    params: getUserParamsSchema
  },
  responses: {
    200: {
      description: "User details fetched successfully",
      content: { "application/json": { schema: ApiResponseSchema } }
    },
    400: {
      description: "Invalid user ID format",
      content: { "application/json": { schema: ErrorResponseSchema } }
    },
    404: {
      description: "User not found",
      content: { "application/json": { schema: ErrorResponseSchema } }
    },
    500: {
      description: "Server or database error",
      content: { "application/json": { schema: ErrorResponseSchema } }
    }
  }
});
router.get("/:id", validate({ params: getUserParamsSchema }), getUserDetails);

export default router;
