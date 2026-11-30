import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

/**
 * @openapi
 * /api/test/connection:
 *   get:
 *     summary: Test database connection to Supabase
 *     tags: [Test]
 *     responses:
 *       200:
 *         description: Supabase connection successful
 *       500:
 *         description: Database connection failed
 */
router.get("/connection", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("users")
            .select("*")
            .limit(1);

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
