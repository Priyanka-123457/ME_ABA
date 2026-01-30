"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedClient({ children }) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem("lp_token");
    if (!token) {
      router.replace("/auth/login");
      return;
    }
    setIsAuthed(true);
    setIsChecking(false);
  }, [router]);

  if (isChecking) {
    return (
      <div className="lp-section">
        <div className="lp-container text-sm text-neutral-600">
          Verifying access…
        </div>
      </div>
    );
  }

  if (!isAuthed) return null;

  return <>{children}</>;
}


