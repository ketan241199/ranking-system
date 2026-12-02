import { z } from "zod";
import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
  OpenApiGeneratorV3
} from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

// Register Bearer JWT Auth scheme
registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
  description: "Enter your Supabase JWT access token"
});

// Register shared reusable schemas
export const UserSchema = registry.register(
  "User",
  z.object({
    id: z.string().uuid(),
    auth_user_id: z.string().uuid().nullable(),
    name: z.string().openapi({ example: "Jane Doe" }),
    email: z.string().email().openapi({ example: "jane@example.com" }),
    is_simulated: z.boolean().openapi({ example: false }),
    created_at: z.string().datetime()
  })
);

export const ApiResponseSchema = registry.register(
  "ApiResponse",
  z.object({
    success: z.boolean().openapi({ example: true }),
    message: z.string().openapi({ example: "Operation successful" }),
    data: z.unknown().optional()
  })
);

export const ErrorResponseSchema = registry.register(
  "ErrorResponse",
  z.object({
    success: z.boolean().openapi({ example: false }),
    message: z.string().openapi({ example: "Validation failed" }),
    errors: z.array(z.record(z.string(), z.unknown())).optional()
  })
);

const isProduction = Boolean(
  process.env.RENDER || process.env.NODE_ENV === "production"
);
const renderUrl =
  process.env.RENDER_EXTERNAL_URL || "https://ranking-system-onhf.onrender.com";

const servers = isProduction
  ? [
      { url: renderUrl, description: "Production Server" },
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: "Local Development"
      }
    ]
  : [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: "Local Development"
      },
      {
        url: "https://ranking-system-onhf.onrender.com",
        description: "Production Server"
      }
    ];

export const generateSwaggerSpec = () => {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "Ranking System API",
      version: "1.0.0",
      description: "API documentation for the Ranking System backend service"
    },
    servers
  });
};
