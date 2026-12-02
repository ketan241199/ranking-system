import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import testRoutes from "./routes/testRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { generateSwaggerSpec } from "./config/swagger.js";
import { errorErrorResponse } from "./utils/response.js";

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());

// Routes
app.use("/api/test", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Swagger API Documentation (generated from Zod schemas & registered paths)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(generateSwaggerSpec()));

app.get("/", (req, res) => {
  res.json({
    message: "Ranking System API is running",
    docs: "/api-docs"
  });
});

// Centralized error handling middleware (must be defined after routes)
app.use(errorErrorResponse);

export default app;
