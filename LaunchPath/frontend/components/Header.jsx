"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const defaultNav = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/mentor-matching", label: "Mentors" },
  { href: "/funding", label: "Funding" },
  { href: "/schemes", label: "Schemes" },
  { href: "/cofounder", label: "Cofounders" },
  { href: "/events", label: "Events" },
  { href: "/resources", label: "Resources" },
  { href: "/ai", label: "AI" }
];

const mentorNav = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/mentees", label: "Mentees" },
  { href: "/events", label: "Events" },
  { href: "/mentor-network", label: "Networking" },
  { href: "/resources", label: "Resources" },
  { href: "/ai", label: "AI Assistant" }
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem("lp_token");
    setIsAuthenticated(Boolean(token));
    const raw = window.localStorage.getItem("lp_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.role) setRole(String(parsed.role).toLowerCase());
      } catch (e) {
        // ignore parse errors
      }
    }
  }, [pathname]);

  const handleLogout = () => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("lp_token");
    setIsAuthenticated(false);
    router.push("/auth/login");
  };

  return (
    <header className="border-b border-gray-200 bg-white shadow-sm">
      <div className="lp-container flex items-center justify-between py-4 gap-4">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] flex items-center justify-center text-white text-sm font-bold">
            LP
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900 hidden sm:inline">
            LaunchPath
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-6 text-sm">
          {(role === "mentor" ? mentorNav : defaultNav).map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                  active
                    ? "text-[#0ea5e9] bg-blue-50"
                    : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                href="/auth/login"
                className="text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Log in
              </Link>
              <Link
                href="/auth/signup"
                className="text-sm btn-primary px-4 py-2"
              >
                Sign up
              </Link>
            </>
          ) : (
            <>
              <span className="hidden sm:inline text-sm text-gray-600">
                Signed in
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm btn-ghost px-4 py-2"
              >
                Log out
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}


