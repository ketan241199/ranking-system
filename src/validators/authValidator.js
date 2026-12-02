import { z } from "zod";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { registry } from "../config/swagger.js";

extendZodWithOpenApi(z);

export const registerSchema = registry.register(
  "RegisterRequest",
  z.object({
    name: z.string().min(1).openapi({ example: "Jane Doe" }),
    email: z.string().email().openapi({ example: "jane@example.com" }),
    password: z.string().min(6).openapi({ example: "securePass123" })
  })
);

export const loginSchema = registry.register(
  "LoginRequest",
  z.object({
    email: z.string().email().openapi({ example: "jane@example.com" }),
    password: z.string().min(1).openapi({ example: "securePass123" })
  })
);
