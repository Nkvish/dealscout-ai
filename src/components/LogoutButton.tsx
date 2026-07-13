"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="text-xs border border-[var(--color-border)] px-3 py-1.5 rounded-md hover:border-[var(--color-ink)]"
    >
      Sign out
    </button>
  );
}
