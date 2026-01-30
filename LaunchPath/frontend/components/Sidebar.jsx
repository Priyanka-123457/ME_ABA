"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/mentor-matching", label: "Mentors", icon: "👤" },
  { href: "/funding", label: "Funding", icon: "💰" },
  { href: "/schemes", label: "Schemes", icon: "📋" },
  { href: "/cofounder", label: "Co-founders", icon: "🤝" },
  { href: "/events", label: "Events", icon: "📅" },
  { href: "/resources", label: "Resources", icon: "📚" },
  { href: "/ai", label: "AI Workspace", icon: "🤖" },
];

const mentorMenu = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/mentees", label: "Mentees", icon: "🧑‍🎓" },
  { href: "/events", label: "Events", icon: "📅" },
  { href: "/mentor-network", label: "Networking", icon: "🤝" },
  { href: "/resources", label: "Resources", icon: "📚" },
  { href: "/ai", label: "AI Assistant", icon: "🤖" },
];

export default function Sidebar({ isCollapsed = false }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(isCollapsed);
  const [role, setRole] = useState(null);

  // Read role from localStorage on client
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("lp_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.role) setRole(String(parsed.role).toLowerCase());
      } catch (e) {
        setRole(null);
      }
    }
  }, []);

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed md:hidden bottom-6 right-6 bg-[#0ea5e9] text-white p-3 rounded-full shadow-lg z-40"
        aria-label="Toggle sidebar"
      >
        ☰
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static h-screen bg-white border-r border-gray-200 transition-all duration-300 z-30 ${
          collapsed ? "w-20" : "w-64"
        } overflow-hidden`}
      >
        <div className="p-4 space-y-6 h-full flex flex-col">
          {/* Logo Area */}
          <div className="flex items-center justify-between">
            {!collapsed && (
              <h2 className="font-bold text-lg text-gray-900">LP</h2>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:block p-1 hover:bg-gray-100 rounded"
              aria-label="Collapse sidebar"
            >
              {collapsed ? "→" : "←"}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            {(role === "mentor" ? mentorMenu : menuItems).map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? "bg-[#0ea5e9] text-white font-semibold"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {!collapsed && <span className="text-sm">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          {!collapsed && (
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                LaunchPath © 2025
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
