// src/app/api/auth/signin/route.js

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "@/lib/db";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const result = await pool.query(
      "SELECT id, email, password, name, student_id, course FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const user = result.rows[0];

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return Response.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        studentId: user.student_id,
        course: user.course,
      },
      token,
    });
  } catch (error) {
    console.error("Signin error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
