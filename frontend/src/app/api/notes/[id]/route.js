// src/app/api/notes/[id]/route.js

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

// PUT - Update a note
export async function PUT(request, { params }) {
  try {
    const userId = await verifyToken(request);
    const noteId = params.id;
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

    // Check if note exists and belongs to user
    const existingNote = await pool.query(
      "SELECT id FROM notes WHERE id = $1 AND user_id = $2",
      [noteId, userId]
    );

    if (existingNote.rows.length === 0) {
      return Response.json(
        { error: "Note not found or unauthorized" },
        { status: 404 }
      );
    }

    const result = await pool.query(
      "UPDATE notes SET title = $1, content = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 AND user_id = $4 RETURNING id, title, content, created_at, updated_at",
      [finalTitle, finalContent, noteId, userId]
    );

    const note = result.rows[0];

    return Response.json({ note });
  } catch (error) {
    console.error("Update note error:", error);
    if (
      error.message === "No token provided" ||
      error.name === "JsonWebTokenError"
    ) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE - Delete a note
export async function DELETE(request, { params }) {
  try {
    const userId = await verifyToken(request);
    const noteId = params.id;

    // Check if note exists and belongs to user
    const existingNote = await pool.query(
      "SELECT id FROM notes WHERE id = $1 AND user_id = $2",
      [noteId, userId]
    );

    if (existingNote.rows.length === 0) {
      return Response.json(
        { error: "Note not found or unauthorized" },
        { status: 404 }
      );
    }

    await pool.query("DELETE FROM notes WHERE id = $1 AND user_id = $2", [
      noteId,
      userId,
    ]);

    return Response.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("Delete note error:", error);
    if (
      error.message === "No token provided" ||
      error.name === "JsonWebTokenError"
    ) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
