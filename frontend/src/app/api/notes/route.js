// src/app/api/notes/route.js

import jwt from "jsonwebtoken";
import { pool } from "@/lib/db"; // Import shared pool

// Helper function to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("No token provided");
  }

  const token = authHeader.substring(7);
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded.userId;
}

// GET - Fetch all notes for a user
export async function GET(request) {
  try {
    const userId = await verifyToken(request);

    const result = await pool.query(
      "SELECT id, title, content, created_at, updated_at FROM notes WHERE user_id = $1 ORDER BY updated_at DESC",
      [userId]
    );

    return Response.json({ notes: result.rows });
  } catch (error) {
    console.error("Get notes error:", error);
    if (
      error.message === "No token provided" ||
      error.name === "JsonWebTokenError"
    ) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST - Create a new note
export async function POST(request) {
  try {
    const userId = await verifyToken(request);
    const { title, content } = await request.json();

    // Validate input
    if (!title && !content) {
      return Response.json(
        { error: "Title or content is required" },
        { status: 400 }
      );
    }

    const finalTitle = title?.trim() || "Untitled Note";
    const finalContent = content?.trim() || "";

    const result = await pool.query(
      "INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING id, title, content, created_at, updated_at",
      [userId, finalTitle, finalContent]
    );

    const note = result.rows[0];

    return Response.json({ note }, { status: 201 });
  } catch (error) {
    console.error("Create note error:", error);
    if (
      error.message === "No token provided" ||
      error.name === "JsonWebTokenError"
    ) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
