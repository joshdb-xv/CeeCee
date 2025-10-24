// src/app/api/timetables/route.js
import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

// GET all timetable entries for a user (optionally filter by day)
export async function GET(req) {
  console.log("=== TIMETABLES GET API START ===");

  try {
    const { searchParams } = new URL(req.url);
    const userId = req.headers.get("x-user-id");
    const day = searchParams.get("day");

    console.log("Headers:", Object.fromEntries(req.headers.entries()));
    console.log("User ID from header:", userId);
    console.log("Day filter:", day);

    if (!userId) {
      console.log("No user ID provided in x-user-id header");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let query = "SELECT * FROM timetables WHERE user_id = $1";
    let params = [userId];

    if (day) {
      query += " AND day_of_week = $2 ORDER BY start_time ASC";
      params.push(day);
    } else {
      query += " ORDER BY day_of_week, start_time ASC";
    }

    console.log("Executing query:", query);
    console.log("With params:", params);

    const { rows } = await pool.query(query, params);

    console.log("Query successful, rows returned:", rows.length);
    console.log("Sample data:", rows.slice(0, 2));

    return NextResponse.json({ timetables: rows });
  } catch (err) {
    console.error("Error in timetables GET API:", err);
    console.error("Error stack:", err.stack);

    return NextResponse.json(
      { error: "Failed to fetch timetables", details: err.message },
      { status: 500 }
    );
  } finally {
    console.log("=== TIMETABLES GET API END ===");
  }
}

// CREATE new timetable entry (one per day)
export async function POST(req) {
  console.log("=== TIMETABLES POST API START ===");

  try {
    const body = await req.json();
    const { subject_name, instructor, classroom, start_time, end_time, days } =
      body;
    const userId = req.headers.get("x-user-id");

    console.log("Request body:", body);
    console.log("User ID from header:", userId);

    if (!userId) {
      console.log("No user ID provided in x-user-id header");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!subject_name || !start_time || !end_time || !days?.length) {
      console.log("Missing required fields:", {
        subject_name: !!subject_name,
        start_time: !!start_time,
        end_time: !!end_time,
        days: days?.length,
      });
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const inserted = [];
    console.log("Creating entries for days:", days);

    for (const day of days) {
      console.log("Inserting entry for day:", day);
      const { rows } = await pool.query(
        `INSERT INTO timetables 
        (user_id, subject_name, instructor, classroom, day_of_week, start_time, end_time) 
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          userId,
          subject_name,
          instructor || null,
          classroom || null,
          day,
          start_time,
          end_time,
        ]
      );
      inserted.push(rows[0]);
      console.log("Inserted entry:", rows[0]);
    }

    console.log("All entries created successfully:", inserted.length);
    return NextResponse.json({ timetables: inserted }, { status: 201 });
  } catch (err) {
    console.error("Error in timetables POST API:", err);
    console.error("Error stack:", err.stack);

    return NextResponse.json(
      { error: "Failed to create timetable", details: err.message },
      { status: 500 }
    );
  } finally {
    console.log("=== TIMETABLES POST API END ===");
  }
}
