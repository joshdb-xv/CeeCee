import { useState, useEffect } from "react";
import {
  FaStickyNote,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaSpinner,
} from "react-icons/fa";

export default function NotesFunction({ user, token }) {
  const [notes, setNotes] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [editNote, setEditNote] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  // Helper function to make authenticated API calls
  const apiCall = async (url, options = {}) => {
    if (!token) {
      throw new Error("No authentication token available");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    return response.json();
  };

  // Load notes from API on component mount
  useEffect(() => {
    const fetchNotes = async () => {
      if (!token) {
        setError("No authentication token available");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await apiCall("/api/notes");
        setNotes(data.notes || []);
      } catch (error) {
        console.error("Error loading notes:", error);
        setError("Failed to load notes. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [token]);

  const handleCreateNote = async () => {
    if (!newNote.title.trim() && !newNote.content.trim()) {
      return;
    }

    try {
      setCreating(true);
      setError(null);

      const data = await apiCall("/api/notes", {
        method: "POST",
        body: JSON.stringify({
          title: newNote.title.trim(),
          content: newNote.content.trim(),
        }),
      });

      setNotes((prev) => [data.note, ...prev]);
      setNewNote({ title: "", content: "" });
      setIsCreating(false);
    } catch (error) {
      console.error("Error creating note:", error);
      setError("Failed to create note. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleEditNote = (noteId) => {
    const note = notes.find((n) => n.id === noteId);
    if (note) {
      setEditNote({ title: note.title, content: note.content });
      setEditingId(noteId);
    }
  };

  const handleSaveEdit = async () => {
    if (!editNote.title.trim() && !editNote.content.trim()) {
      return;
    }

    try {
      setUpdating(true);
      setError(null);

      const data = await apiCall(`/api/notes/${editingId}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editNote.title.trim(),
          content: editNote.content.trim(),
        }),
      });

      setNotes((prev) =>
        prev.map((note) => (note.id === editingId ? data.note : note))
      );

      setEditingId(null);
      setEditNote({ title: "", content: "" });
    } catch (error) {
      console.error("Error updating note:", error);
      setError("Failed to update note. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      setDeleting(noteId);
      setError(null);

      await apiCall(`/api/notes/${noteId}`, {
        method: "DELETE",
      });

      setNotes((prev) => prev.filter((note) => note.id !== noteId));
    } catch (error) {
      console.error("Error deleting note:", error);
      setError("Failed to delete note. Please try again.");
    } finally {
      setDeleting(null);
    }
  };

  const handleCancelCreate = () => {
    setIsCreating(false);
    setNewNote({ title: "", content: "" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditNote({ title: "", content: "" });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Show loading spinner while fetching notes
  if (loading) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-center py-8">
          <FaSpinner className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  // Show error message if no token
  if (!token) {
    return (
      <div className="p-4">
        <div className="text-center py-8">
          <p className="text-accent mb-2 font-semibold">
            Authentication required
          </p>
          <p className="text-gray-dark">Please log in to view your notes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-black flex items-center gap-2 py-2">
          <FaStickyNote className="w-5 h-5 text-primary" />
          My Notes
        </h2>
        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2 font-medium"
          >
            <FaPlus className="w-4 h-4" />
            New Note
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-accent/10 border border-accent/30 rounded-lg">
          <p className="text-accent font-medium text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-accent hover:text-accent/80 text-xs mt-1 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Create New Note Form */}
      {isCreating && (
        <div className="mb-6 p-4 bg-white rounded-lg border-2 border-primary/20">
          <div className="mb-3">
            <input
              type="text"
              placeholder="Note title..."
              value={newNote.title}
              onChange={(e) =>
                setNewNote((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary text-gray-dark text-xl placeholder:text-gray-mid"
              autoFocus
              disabled={creating}
            />
          </div>
          <div className="mb-4">
            <textarea
              placeholder="Write your note here..."
              value={newNote.content}
              onChange={(e) =>
                setNewNote((prev) => ({ ...prev, content: e.target.value }))
              }
              rows={4}
              className="w-full p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary resize-none text-gray-dark text-lg placeholder:text-gray-mid"
              disabled={creating}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreateNote}
              disabled={creating}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {creating ? (
                <FaSpinner className="w-4 h-4 animate-spin" />
              ) : (
                <FaSave className="w-4 h-4" />
              )}
              {creating ? "Saving..." : "Save Note"}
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

      {/* Notes List */}
      <div className="space-y-4">
        {notes.length === 0 ? (
          <div className="text-center py-8">
            <FaStickyNote className="w-12 h-12 mx-auto text-gray-mid mb-4" />
            <p className="text-gray-dark font-medium">
              No notes yet. Create your first note!
            </p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="bg-white p-4 rounded-lg border border-gray/40 shadow-sm"
            >
              {editingId === note.id ? (
                // Edit Mode
                <div>
                  <div className="mb-3">
                    <input
                      type="text"
                      value={editNote.title}
                      onChange={(e) =>
                        setEditNote((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      className="w-full p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary font-medium text-gray-dark text-xl"
                      disabled={updating}
                    />
                  </div>
                  <div className="mb-4">
                    <textarea
                      value={editNote.content}
                      onChange={(e) =>
                        setEditNote((prev) => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      rows={4}
                      className="w-full p-2 border border-gray-mid/40 rounded-md focus:outline-none focus:border-primary resize-none text-gray-dark text-lg"
                      disabled={updating}
                    />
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
                      {note.title}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditNote(note.id)}
                        disabled={deleting === note.id}
                        className="p-1 text-gray-mid hover:text-orange-500 transition-colors disabled:opacity-50"
                        title="Edit note"
                      >
                        <FaEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        disabled={deleting === note.id}
                        className="p-1 text-gray-mid hover:text-red-500 transition-colors disabled:opacity-50"
                        title="Delete note"
                      >
                        {deleting === note.id ? (
                          <FaSpinner className="w-5 h-5 animate-spin" />
                        ) : (
                          <FaTrash className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-dark text-lg mb-3 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>
                  <div className="text-sm text-gray-mid font-medium">
                    Created: {formatDate(note.created_at)}
                    {note.updated_at !== note.created_at && (
                      <span className="ml-3">
                        Updated: {formatDate(note.updated_at)}
                      </span>
                    )}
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
