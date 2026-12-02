import { sendError } from "../utils/response.js";

/**
 * Validates req.params, req.query, and req.body against Zod schemas.
 * Stores parsed/coerced values on req.validated (Express 5 req.query is read-only).
 *
 * @param {{ params?: import("zod").ZodType, query?: import("zod").ZodType, body?: import("zod").ZodType }} schemas
 */
export const validate = (schemas) => (req, res, next) => {
  const validated = {};

  for (const key of ["params", "query", "body"]) {
    const schema = schemas[key];
    if (!schema) continue;

    const result = schema.safeParse(req[key]);
    if (!result.success) {
      return sendError(res, 400, "Validation failed", result.error.issues);
    }

    validated[key] = result.data;
  }

  req.validated = validated;
  next();
};
