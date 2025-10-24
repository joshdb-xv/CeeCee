// src/components/Navbar.js

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  IoSettingsOutline,
  IoLogOutOutline,
  IoChevronDownOutline,
} from "react-icons/io5";

export default function Navbar({ user }) {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // IMPORTANT: Logout handler - DON'T DELETE
  const handleLogout = async () => {
    setIsLoggingOut(true);

    // Small delay to show loading state (simulates API call)
    await new Promise((resolve) => setTimeout(resolve, 800));

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth");
  };

  const confirmLogout = () => {
    setIsDropdownOpen(false);
    setShowLogoutConfirm(true);
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const proceedLogout = () => {
    // Don't close modal yet - keep it open to show loading
    handleLogout();
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const closeDropdown = () => {
    setIsDropdownOpen(false);
  };

  return (
    /* NAVIGATION BAR - Edit background, shadow, spacing */
    <div className="mx-80 px-8 bg-white border-b border-r border-l border-black/10">
      <div className="flex justify-between items-center h-24">
        {/* LOGO SECTION - Edit logo styling */}
        <div className="flex items-center">
          <h1 className="text-3xl text-primary font-semibold">CeeCee</h1>
        </div>

        {/* USER INFO & SETTINGS DROPDOWN - Edit spacing, button colors */}
        <div className="flex items-center space-x-4">
          <p className="text-xl text-black font-medium">
            Welcome, <span className="text-primary">{user?.name}</span>
          </p>

          {/* SETTINGS DROPDOWN */}
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="flex items-center space-x-2 text-gray-mid hover:text-black transition-colors p-2 rounded-md hover:bg-gray-light"
            >
              <IoSettingsOutline size={20} />
              <IoChevronDownOutline
                size={16}
                className={`transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* DROPDOWN MENU */}
            {isDropdownOpen && (
              <>
                {/* BACKDROP */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={closeDropdown}
                ></div>

                {/* DROPDOWN CONTENT */}
                <div className="absolute right-0 mt-2 w-32 bg-white border border-gray rounded-md shadow-lg z-20">
                  <div className="py-1">
                    {/* SETTINGS OPTION */}
                    <button
                      onClick={() => {
                        closeDropdown();
                        // Add settings navigation here
                        console.log("Navigate to settings");
                      }}
                      className="flex items-center space-x-3 w-full text-left px-4 py-2 text-sm text-gray-dark hover:bg-gray-light transition-colors"
                    >
                      <IoSettingsOutline size={16} />
                      <span>Settings</span>
                    </button>

                    {/* DIVIDER */}
                    <div className="border-t border-gray my-1"></div>

                    {/* LOGOUT OPTION */}
                    <button
                      onClick={confirmLogout}
                      disabled={isLoggingOut}
                      className="flex items-center space-x-3 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <IoLogOutOutline size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-80 mx-4 shadow-2xl">
            <div className="text-center">
              <div className="mb-4">
                <IoLogOutOutline size={48} className="mx-auto text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">
                Confirm Logout
              </h3>
              <p className="text-gray-dark mb-6">
                {isLoggingOut
                  ? "Logging you out..."
                  : "Are you sure you want to log out of your account?"}
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={cancelLogout}
                  disabled={isLoggingOut}
                  className="flex-1 px-4 py-2 text-gray-dark bg-gray-light rounded-lg hover:bg-gray transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={proceedLogout}
                  disabled={isLoggingOut}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center h-10"
                >
                  {isLoggingOut ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Logout</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
