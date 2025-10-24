import { useState, useEffect } from "react";
import {
  FaCalendarAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaSpinner,
} from "react-icons/fa";

export default function TimetableFunction({ user, token }) {
  const [timetables, setTimetables] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newEntry, setNewEntry] = useState({
    subject_name: "",
    instructor: "",
    classroom: "",
    start_time: "",
    end_time: "",
    days: [],
  });
  const [editEntry, setEditEntry] = useState({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);
  const [selectedDay, setSelectedDay] = useState(
    new Date().toLocaleDateString("en-US", { weekday: "long" })
  );

  // Generic API caller with better error handling
  const apiCall = async (url, options = {}) => {
    console.log("API Call Debug:", {
      url,
      token: !!token,
      userId: user?.id,
      user,
    });

    if (!token) throw new Error("No authentication token available");
    if (!user?.id) throw new Error("User ID not available");

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "x-user-id": user.id.toString(), // Ensure it's a string
          ...options.headers,
        },
      });

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.log("Error response:", errorText);

        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }

        throw new Error(
          errorData.error || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("API Response data:", data);
      return data;
    } catch (error) {
      console.error("API Call failed:", error);
      throw error;
    }
  };

  // Group timetable entries by subject, instructor, classroom, and time
  const groupTimetableEntries = (entries) => {
    const grouped = {};

    entries.forEach((entry) => {
      const key = `${entry.subject_name}-${entry.instructor}-${entry.classroom}-${entry.start_time}-${entry.end_time}`;

      if (!grouped[key]) {
        grouped[key] = {
          id: entry.id, // Use the first ID as representative
          subject_name: entry.subject_name,
          instructor: entry.instructor,
          classroom: entry.classroom,
          start_time: entry.start_time,
          end_time: entry.end_time,
          days: [entry.day_of_week],
          entries: [entry], // Keep track of all individual entries
        };
      } else {
        grouped[key].days.push(entry.day_of_week);
        grouped[key].entries.push(entry);
      }
    });

    return Object.values(grouped);
  };

  // Fetch timetables with better error handling
  useEffect(() => {
    const fetchTimetables = async () => {
      console.log("Starting fetch timetables...", { token: !!token, user });

      try {
        setLoading(true);
        setError(null);

        const data = await apiCall("/api/timetables");
        console.log("Fetched timetables data:", data);

        // Group the individual day entries into subjects with multiple days
        const groupedTimetables = groupTimetableEntries(data.timetables || []);
        console.log("Grouped timetables:", groupedTimetables);

        setTimetables(groupedTimetables);
      } catch (err) {
        console.error("Error loading timetables:", err);
        setError(`Failed to load timetable: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (token && user?.id) {
      fetchTimetables();
    } else {
      console.log("Missing requirements:", {
        token: !!token,
        userId: user?.id,
      });
      setLoading(false);
    }
  }, [token, user?.id]);

  // Create timetable entry
  const handleCreate = async () => {
    if (
      !newEntry.subject_name.trim() ||
      !newEntry.start_time ||
      !newEntry.end_time ||
      newEntry.days.length === 0
    ) {
      setError(
        "Please fill in all required fields and select at least one day."
      );
      return;
    }

    try {
      setCreating(true);
      setError(null);

      const data = await apiCall("/api/timetables", {
        method: "POST",
        body: JSON.stringify(newEntry),
      });

      // Group the new entries and add to timetables
      const groupedNewEntries = groupTimetableEntries(data.timetables);
      setTimetables((prev) => [...groupedNewEntries, ...prev]);

      setNewEntry({
        subject_name: "",
        instructor: "",
        classroom: "",
        start_time: "",
        end_time: "",
        days: [],
      });
      setIsCreating(false);
    } catch (err) {
      console.error("Error creating timetable:", err);
      setError("Failed to create timetable. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // Edit timetable
  const handleEdit = (timetableGroup) => {
    setEditEntry({
      subject_name: timetableGroup.subject_name,
      instructor: timetableGroup.instructor || "",
      classroom: timetableGroup.classroom || "",
      start_time: timetableGroup.start_time,
      end_time: timetableGroup.end_time,
      days: [...timetableGroup.days],
    });
    setEditingId(timetableGroup.id);
  };

  const handleSaveEdit = async () => {
    if (
      !editEntry.subject_name.trim() ||
      !editEntry.start_time ||
      !editEntry.end_time ||
      editEntry.days.length === 0
    ) {
      setError(
        "Please fill in all required fields and select at least one day."
      );
      return;
    }

    try {
      setUpdating(true);
      setError(null);

      const timetableGroup = timetables.find((t) => t.id === editingId);
      if (!timetableGroup) throw new Error("Timetable not found");

      // Delete all existing entries for this subject
      await Promise.all(
        timetableGroup.entries.map((entry) =>
          apiCall(`/api/timetables/${entry.id}`, { method: "DELETE" })
        )
      );

      // Create new entries for the updated days
      const data = await apiCall("/api/timetables", {
        method: "POST",
        body: JSON.stringify(editEntry),
      });

      // Update the timetables state
      const groupedUpdatedEntries = groupTimetableEntries(data.timetables);
      setTimetables((prev) => [
        ...groupedUpdatedEntries,
        ...prev.filter((t) => t.id !== editingId),
      ]);

      setEditingId(null);
      setEditEntry({});
    } catch (err) {
      console.error("Error updating timetable:", err);
      setError("Failed to update timetable. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  // Delete timetable
  const handleDelete = async (timetableGroup) => {
    if (!confirm("Are you sure you want to delete this subject schedule?"))
      return;

    try {
      setDeleting(timetableGroup.id);
      setError(null);

      // Delete all entries for this subject
      await Promise.all(
        timetableGroup.entries.map((entry) =>
          apiCall(`/api/timetables/${entry.id}`, { method: "DELETE" })
        )
      );

      setTimetables((prev) => prev.filter((t) => t.id !== timetableGroup.id));
    } catch (err) {
      console.error("Error deleting timetable:", err);
      setError("Failed to delete timetable. Please try again.");
    } finally {
      setDeleting(null);
    }
  };

  // Cancel actions
  const handleCancelCreate = () => {
    setIsCreating(false);
    setNewEntry({
      subject_name: "",
      instructor: "",
      classroom: "",
      start_time: "",
      end_time: "",
      days: [],
    });
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditEntry({});
    setError(null);
  };

  // Day toggler
  const toggleDay = (entry, setEntry, day) => {
    setEntry((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  };

  const daysOfWeek = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const filteredEntries = timetables.filter((entry) =>
    entry.days.includes(selectedDay)
  );

  // UI
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <FaSpinner className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!token || !user?.id) {
    return (
      <div className="text-center py-8">
        <p className="text-accent mb-2 font-semibold">
          Authentication required
        </p>
        <p className="text-gray-dark">Please log in to view your timetable.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-black flex items-center gap-2 py-2">
          <FaCalendarAlt className="w-5 h-5 text-primary" />
          My Timetable
        </h2>
        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2 font-medium"
          >
            <FaPlus className="w-4 h-4" />
            New Subject
          </button>
        )}
      </div>

      {/* Day Selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {daysOfWeek.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-3 py-1 rounded-lg font-medium ${
              selectedDay === day
                ? "bg-primary text-white"
                : "bg-gray-mid text-white hover:bg-gray-dark"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
          <p className="text-red-700 font-medium text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-red-700 hover:text-red-800 text-xs mt-1 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Create Form */}
      {isCreating && (
        <div className="mb-6 p-4 bg-white rounded-lg border-2 border-primary/20">
          <div className="grid gap-3 mb-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Subject Name *"
              value={newEntry.subject_name}
              onChange={(e) =>
                setNewEntry((prev) => ({
                  ...prev,
                  subject_name: e.target.value,
                }))
              }
              className="p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
              disabled={creating}
            />
            <input
              type="text"
              placeholder="Instructor"
              value={newEntry.instructor}
              onChange={(e) =>
                setNewEntry((prev) => ({ ...prev, instructor: e.target.value }))
              }
              className="p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
              disabled={creating}
            />
            <input
              type="text"
              placeholder="Classroom"
              value={newEntry.classroom}
              onChange={(e) =>
                setNewEntry((prev) => ({ ...prev, classroom: e.target.value }))
              }
              className="p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
              disabled={creating}
            />
            <div className="flex gap-2">
              <input
                type="time"
                placeholder="Start Time *"
                value={newEntry.start_time}
                onChange={(e) =>
                  setNewEntry((prev) => ({
                    ...prev,
                    start_time: e.target.value,
                  }))
                }
                className="flex-1 p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                disabled={creating}
              />
              <input
                type="time"
                placeholder="End Time *"
                value={newEntry.end_time}
                onChange={(e) =>
                  setNewEntry((prev) => ({ ...prev, end_time: e.target.value }))
                }
                className="flex-1 p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                disabled={creating}
              />
            </div>
          </div>
          <div className="mb-4">
            <p className="text-sm text-gray-dark mb-2">Select Days *</p>
            <div className="flex gap-2 flex-wrap">
              {daysOfWeek.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(newEntry, setNewEntry, day)}
                  className={`px-3 py-1 rounded-lg font-medium ${
                    newEntry.days.includes(day)
                      ? "bg-primary text-white"
                      : "bg-gray-mid text-white hover:bg-gray-dark"
                  }`}
                  disabled={creating}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              disabled={creating}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {creating ? (
                <FaSpinner className="w-4 h-4 animate-spin" />
              ) : (
                <FaSave className="w-4 h-4" />
              )}
              {creating ? "Saving..." : "Save Subject"}
            </button>
            <button
              onClick={handleCancelCreate}
              disabled={creating}
              className="px-4 py-2 bg-gray-mid text-white rounded-lg hover:bg-gray-dark transition-colors flex items-center gap-2 disabled:opacity-50 font-medium"
            >
              <FaTimes className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Timetable List */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-8">
            <FaCalendarAlt className="w-12 h-12 mx-auto text-gray-mid mb-4" />
            <p className="text-gray-dark font-medium">
              No subjects scheduled for {selectedDay}.
            </p>
          </div>
        ) : (
          filteredEntries
            .sort((a, b) => a.start_time.localeCompare(b.start_time))
            .map((entry) => (
              <div
                key={entry.id}
                className="bg-white p-4 rounded-lg border border-gray/40 shadow-sm"
              >
                {editingId === entry.id ? (
                  // Edit Mode
                  <div>
                    <div className="grid gap-3 mb-4 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Subject Name *"
                        value={editEntry.subject_name}
                        onChange={(e) =>
                          setEditEntry((prev) => ({
                            ...prev,
                            subject_name: e.target.value,
                          }))
                        }
                        className="p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                        disabled={updating}
                      />
                      <input
                        type="text"
                        placeholder="Instructor"
                        value={editEntry.instructor}
                        onChange={(e) =>
                          setEditEntry((prev) => ({
                            ...prev,
                            instructor: e.target.value,
                          }))
                        }
                        className="p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                        disabled={updating}
                      />
                      <input
                        type="text"
                        placeholder="Classroom"
                        value={editEntry.classroom}
                        onChange={(e) =>
                          setEditEntry((prev) => ({
                            ...prev,
                            classroom: e.target.value,
                          }))
                        }
                        className="p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                        disabled={updating}
                      />
                      <div className="flex gap-2">
                        <input
                          type="time"
                          value={editEntry.start_time}
                          onChange={(e) =>
                            setEditEntry((prev) => ({
                              ...prev,
                              start_time: e.target.value,
                            }))
                          }
                          className="flex-1 p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                          disabled={updating}
                        />
                        <input
                          type="time"
                          value={editEntry.end_time}
                          onChange={(e) =>
                            setEditEntry((prev) => ({
                              ...prev,
                              end_time: e.target.value,
                            }))
                          }
                          className="flex-1 p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark"
                          disabled={updating}
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <p className="text-sm text-gray-dark mb-2">
                        Select Days *
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {daysOfWeek.map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              toggleDay(editEntry, setEditEntry, day)
                            }
                            className={`px-3 py-1 rounded-lg font-medium ${
                              editEntry.days.includes(day)
                                ? "bg-primary text-white"
                                : "bg-gray-mid text-white hover:bg-gray-dark"
                            }`}
                            disabled={updating}
                          >
                            {day.slice(0, 3)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveEdit}
                        disabled={updating}
                        className="px-3 py-1 bg-primary text-white rounded hover:bg-primary-dark transition-colors flex items-center gap-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        {updating ? (
                          <FaSpinner className="w-3 h-3 animate-spin" />
                        ) : (
                          <FaSave className="w-3 h-3" />
                        )}
                        {updating ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        disabled={updating}
                        className="px-3 py-1 bg-gray-mid text-white rounded hover:bg-gray-dark transition-colors flex items-center gap-1 text-sm disabled:opacity-50 font-medium"
                      >
                        <FaTimes className="w-3 h-3" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-black text-xl">
                        {entry.subject_name}
                      </h3>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          disabled={deleting === entry.id}
                          className="p-1 text-gray-mid hover:text-orange-500 transition-colors disabled:opacity-50"
                          title="Edit"
                        >
                          <FaEdit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(entry)}
                          disabled={deleting === entry.id}
                          className="p-1 text-gray-mid hover:text-red-500 transition-colors disabled:opacity-50"
                          title="Delete"
                        >
                          {deleting === entry.id ? (
                            <FaSpinner className="w-5 h-5 animate-spin" />
                          ) : (
                            <FaTrash className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                    {(entry.instructor || entry.classroom) && (
                      <p className="text-gray-dark text-lg mb-1">
                        {entry.instructor}
                        {entry.instructor && entry.classroom && " • "}
                        {entry.classroom}
                      </p>
                    )}
                    <p className="text-gray-mid font-medium mb-2">
                      {entry.start_time} – {entry.end_time}
                    </p>
                    <div className="flex gap-1 flex-wrap text-sm font-medium">
                      {entry.days.map((d) => (
                        <span
                          key={d}
                          className="px-2 py-0.5 bg-primary/10 text-primary rounded-full"
                        >
                          {d.slice(0, 3)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
        )}
      </div>
    </div>
  );
}
