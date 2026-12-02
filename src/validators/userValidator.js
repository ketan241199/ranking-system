import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const getUsersQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1)
    .openapi({
      description: "Page number (1-indexed)",
      example: 1
    }),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20)
    .openapi({
      description: "Number of users per page (max 100)",
      example: 20
    })
});

export const getUserParamsSchema = z.object({
  id: z.string().uuid().openapi({
    description: "User UUID",
    example: "3fb94102-f906-4a31-9fcb-d1154e5ab6fb"
  })
});

