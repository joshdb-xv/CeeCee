// src/app/api/timetables/[id]/route.js
import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

// GET a single timetable entry
export async function GET(req, { params }) {
  try {
    const userId = req.headers.get("x-user-id");
    const { id } = params;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { rows } = await pool.query(
      "SELECT * FROM timetables WHERE id = $1 AND user_id = $2",
      [id, userId]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ timetable: rows[0] });
  } catch (err) {
    console.error("Error fetching timetable:", err);
    return NextResponse.json(
      { error: "Failed to fetch timetable" },
      { status: 500 }
    );
  }
}

// UPDATE a timetable entry
export async function PUT(req, { params }) {
  try {
    const userId = req.headers.get("x-user-id");
    const { id } = params;
    const body = await req.json();
    const {
      subject_name,
      instructor,
      classroom,
      day_of_week,
      start_time,
      end_time,
    } = body;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { rows } = await pool.query(
      `UPDATE timetables 
      SET subject_name = $1, instructor = $2, classroom = $3, 
      day_of_week = $4, start_time = $5, end_time = $6, updated_at = now()
      WHERE id = $7 AND user_id = $8
      RETURNING *`,
      [
        subject_name,
        instructor,
        classroom,
        day_of_week,
        start_time,
        end_time,
        id,
        userId,
      ]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({ timetable: rows[0] });
  } catch (err) {
    console.error("Error updating timetable:", err);
    return NextResponse.json(
      { error: "Failed to update timetable" },
      { status: 500 }
    );
  }
}

// DELETE a timetable entry
export async function DELETE(req, { params }) {
  try {
    const userId = req.headers.get("x-user-id");
    const { id } = params;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { rowCount } = await pool.query(
      "DELETE FROM timetables WHERE id = $1 AND user_id = $2",
      [id, userId]
    );

    if (rowCount === 0) {
      return NextResponse.json(
        { error: "Not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("Error deleting timetable:", err);
    return NextResponse.json(
      { error: "Failed to delete timetable" },
      { status: 500 }
    );
  }
}
