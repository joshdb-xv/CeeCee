"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaMap, FaStickyNote, FaCalendarAlt } from "react-icons/fa";
import Navbar from "../../components/Navbar";
import NotesFunction from "@/components/NotesFunction";
import TimetableFunction from "@/components/TimetableFunction";

export default function Home() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMode, setActiveMode] = useState(null);
  const router = useRouter();

  // IMPORTANT: Authentication check - DON'T DELETE
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!storedToken || !userData) {
      router.push("/auth");
      return;
    }

    try {
      setUser(JSON.parse(userData));
      setToken(storedToken);
    } catch (error) {
      console.error("Error parsing user data:", error);
      router.push("/auth");
      return;
    }

    setLoading(false);
  }, [router]);

  // Toggle button handlers
  const handleNotesClick = () => {
    setActiveMode(activeMode === "notes" ? null : "notes");
    console.log("Notes mode:", activeMode === "notes" ? "off" : "on");
  };

  const handleMapClick = () => {
    setActiveMode(activeMode === "map" ? null : "map");
    console.log("Map mode:", activeMode === "map" ? "off" : "on");
  };

  const handleTimetableClick = () => {
    setActiveMode(activeMode === "timetable" ? null : "timetable");
    console.log("Timetable mode:", activeMode === "timetable" ? "off" : "on");
  };

  // Loading screen
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Redirect if no user - IMPORTANT: DON'T DELETE
  if (!user) {
    return null;
  }

  return (
    <div className="bg-gray-light">
      <div className="sticky top-0 z-10">
        <Navbar user={user} />
        {/* Toggle Buttons */}
        <div className="mx-80 p-8 border-b border-r border-l border-black/10 bg-white">
          <div className="flex gap-4">
            <button
              onClick={handleMapClick}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 border-2 flex items-center gap-2 ${
                activeMode === "map"
                  ? "bg-primary text-white border-primary transform scale-105"
                  : "bg-white text-gray-dark border-black/10 hover:border-gray hover:transform hover:scale-102"
              }`}
            >
              <FaMap className="w-4 h-4" />
              Map
            </button>
            <button
              onClick={handleNotesClick}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 border-2 flex items-center gap-2 ${
                activeMode === "notes"
                  ? "bg-primary text-white border-primary transform scale-105"
                  : "bg-white text-gray-dark border-black/10 hover:border-gray hover:transform hover:scale-102"
              }`}
            >
              <FaStickyNote className="w-4 h-4" />
              Notes
            </button>
            <button
              onClick={handleTimetableClick}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 border-2 flex items-center gap-2 ${
                activeMode === "timetable"
                  ? "bg-primary text-white border-primary transform scale-105"
                  : "bg-white text-gray-dark border-black/10 hover:border-gray hover:transform hover:scale-102"
              }`}
            >
              <FaCalendarAlt className="w-4 h-4" />
              Timetable
            </button>
          </div>
        </div>
      </div>

      <div className="mx-80 border-r border-l border-black/10 bg-white">
        {/* Content Area */}
        <div className="p-6 h-[100vh]">
          {activeMode === "notes" && (
            <NotesFunction user={user} token={token} />
          )}

          {activeMode === "map" && (
            <div className="p-4 rounded-lg bg-gray-light">
              <h2 className="text-xl font-semibold mb-4 text-gray-dark flex items-center gap-2">
                <FaMap className="w-5 h-5" />
                Map Mode Active
              </h2>
              <p className="text-gray-mid">
                Map functionality will be implemented here...
              </p>
            </div>
          )}

          {activeMode === "timetable" && (
            <TimetableFunction user={user} token={token} />
          )}

          {!activeMode && (
            <div className="text-center py-12">
              <h2 className="text-2xl font-semibold mb-4 text-gray-dark">
                Welcome back, {user?.name || "User"}!
              </h2>
              <p className="text-gray-mid">
                Select a mode above to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
