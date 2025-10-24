"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Auth() {
  // Form state management
  const [isSignIn, setIsSignIn] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    studentId: "",
    course: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  const router = useRouter();

  // IMPORTANT: Check if user is already logged in - DON'T DELETE
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      router.push("/home");
      return;
    }

    setCheckingAuth(false);
  }, [router]);

  // IMPORTANT: Form input handler - DON'T DELETE
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // IMPORTANT: Form submission handler - DON'T DELETE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = isSignIn ? "/api/auth/signin" : "/api/auth/signup";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        router.push("/home");
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // IMPORTANT: Toggle between sign in/sign up - DON'T DELETE
  const toggleMode = () => {
    setIsSignIn(!isSignIn);
    setError("");
    setFormData({
      email: "",
      password: "",
      name: "",
      studentId: "",
      course: "",
    });
  };

  // Loading screen while checking auth - STYLE AS NEEDED
  if (checkingAuth) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    // MAIN CONTAINER - Edit background, layout
    <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-light">
      {/* FORM CARD - Edit size, shadow, background, rounded corners */}
      <div className="bg-white p-8 rounded-2xl border border-black/10 w-full max-w-md">
        {/* APP TITLE - Edit color, size, spacing */}
        <div className="flex items-center justify-center">
          <Link
            href="/"
            className="text-3xl text-primary font-semibold mb-8 cursor-pointer"
          >
            CeeCee
          </Link>
        </div>

        {/* TOGGLE BUTTONS CONTAINER - Edit layout, spacing */}
        <div className="flex mb-6">
          {/* SIGN IN BUTTON - Edit colors, hover effects */}
          <button
            onClick={() => setIsSignIn(true)}
            className={`flex-1 py-2 px-4 text-center rounded-l-lg transition-colors cursor-pointer ${
              isSignIn
                ? "bg-primary text-white"
                : "bg-gray-light text-gray-dark hover:bg-gray"
            }`}
          >
            Sign In
          </button>

          {/* SIGN UP BUTTON - Edit colors, hover effects */}
          <button
            onClick={() => setIsSignIn(false)}
            className={`flex-1 py-2 px-4 text-center rounded-r-lg transition-colors cursor-pointer ${
              !isSignIn
                ? "bg-primary text-white"
                : "bg-gray-light text-gray-dark hover:bg-gray"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* FORM - IMPORTANT: Keep onSubmit handler */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* FULL NAME FIELD - Only shows for sign up, edit styling */}
          {!isSignIn && (
            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required={!isSignIn}
                className="w-full px-3 py-2 border border-gray rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter your full name"
                autoComplete="off"
              />
            </div>
          )}

          {/* EMAIL FIELD - IMPORTANT: Keep name, value, onChange */}
          <div>
            <label className="block text-sm font-medium text-black mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Enter your email"
              autoComplete="off"
            />
          </div>

          {/* PASSWORD FIELD - IMPORTANT: Keep name, value, onChange */}
          <div>
            <label className="block text-sm font-medium text-black mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-gray rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Enter your password"
              autoComplete="off"
            />
          </div>

          {/* ERROR MESSAGE - Edit colors, styling */}
          {error && (
            <div className="text-red-500 text-sm bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          {/* SUBMIT BUTTON - IMPORTANT: Keep type, disabled, onClick - Edit colors, hover */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2 px-4 rounded-md cursor-pointer hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Please wait..." : isSignIn ? "Sign In" : "Sign Up"}
          </button>
        </form>

        {/* TOGGLE LINK - Edit colors, spacing */}
        <div className="mt-4 text-center">
          <button
            onClick={toggleMode}
            className="text-primary hover:text-primary-dark text-sm cursor-pointer"
          >
            {isSignIn
              ? "Don't have an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
