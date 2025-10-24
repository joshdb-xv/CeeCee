// Debug component to test API connectivity
export default function TimetableDebug({ user, token }) {
  const testAPI = async () => {
    console.log("=== API TEST START ===");
    console.log("User:", user);
    console.log("Token:", token ? "Present" : "Missing");
    console.log("User ID:", user?.id);

    if (!token) {
      console.error("No token provided");
      return;
    }

    if (!user?.id) {
      console.error("No user ID provided");
      return;
    }

    try {
      const response = await fetch("/api/timetables", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "x-user-id": user.id.toString(),
        },
      });

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);

      const responseText = await response.text();
      console.log("Raw response:", responseText);

      if (response.ok) {
        try {
          const data = JSON.parse(responseText);
          console.log("Parsed data:", data);
        } catch (e) {
          console.error("Failed to parse JSON:", e);
        }
      } else {
        console.error("Request failed:", responseText);
      }
    } catch (error) {
      console.error("Network error:", error);
    }

    console.log("=== API TEST END ===");
  };

  return (
    <div className="p-4 border border-red-500 rounded-lg bg-red-50 mb-4">
      <h3 className="text-lg font-bold text-red-700 mb-2">Debug Information</h3>
      <div className="space-y-2 text-sm">
        <div>Token: {token ? "✅ Present" : "❌ Missing"}</div>
        <div>User: {user ? "✅ Present" : "❌ Missing"}</div>
        <div>User ID: {user?.id ? `✅ ${user.id}` : "❌ Missing"}</div>
        <div>User Type: {typeof user?.id}</div>
        <button
          onClick={testAPI}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Test API Call
        </button>
      </div>
    </div>
  );
}
