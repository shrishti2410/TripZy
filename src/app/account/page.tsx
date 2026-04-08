"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { Loader2, Lock, Mail, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import * as React from "react";

const inputCls = (error?: string) =>
  `w-full h-11 rounded-lg border bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 ${
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-400/20"
      : "border-[#D6D0C8] focus:border-brand-600 focus:ring-brand-600/20"
  }`;

function FieldIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]">
      {children}
    </span>
  );
}

export default function AccountPage() {
  const { data: session, update: updateSession, status } = useSession();
  const router = useRouter();

  // Profile fields
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = React.useState(false);
  const [savingProfile, setSavingProfile] = React.useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = React.useState(false);
  const [savingPassword, setSavingPassword] = React.useState(false);

  // Pre-fill from session once loaded
  React.useEffect(() => {
    if (session?.user) {
      setName(session.user.name ?? "");
      setEmail(session.user.email ?? "");
    }
  }, [session]);

  // Redirect if unauthenticated
  React.useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(false);
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Update failed");
      await updateSession({ name: name.trim(), email: email.trim() });
      setProfileSuccess(true);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Password update failed");
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Password update failed");
    } finally {
      setSavingPassword(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5]">
        <Loader2 className="size-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold text-[#1C1917]">Account Settings</h1>
        <p className="mt-1 text-sm text-[#78716C]">Manage your profile and password.</p>

        <div className="mt-8 space-y-6">
          {/* ── Profile card ─────────────────────────────── */}
          <Card>
            <CardContent className="py-6">
              <h2 className="mb-5 text-base font-semibold text-[#1C1917]">Profile</h2>
              <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                    Full name
                  </label>
                  <div className="relative">
                    <FieldIcon><User className="size-4" /></FieldIcon>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls()}
                      placeholder="Alice Sharma"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                    Email address
                  </label>
                  <div className="relative">
                    <FieldIcon><Mail className="size-4" /></FieldIcon>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls()}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                {profileError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {profileError}
                  </p>
                )}
                {profileSuccess && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    Profile updated successfully.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-500 active:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile && <Loader2 className="size-4 animate-spin" />}
                  Save changes
                </button>
              </form>
            </CardContent>
          </Card>

          {/* ── Password card ─────────────────────────────── */}
          <Card>
            <CardContent className="py-6">
              <h2 className="mb-5 text-base font-semibold text-[#1C1917]">Change Password</h2>
              <form onSubmit={(e) => void handleSavePassword(e)} className="space-y-4">
                <div>
                  <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                    Current password
                  </label>
                  <div className="relative">
                    <FieldIcon><Lock className="size-4" /></FieldIcon>
                    <input
                      id="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={inputCls()}
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                    New password
                  </label>
                  <div className="relative">
                    <FieldIcon><Lock className="size-4" /></FieldIcon>
                    <input
                      id="newPassword"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={inputCls()}
                      placeholder="Min. 8 characters"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                    Confirm new password
                  </label>
                  <div className="relative">
                    <FieldIcon><Lock className="size-4" /></FieldIcon>
                    <input
                      id="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={inputCls()}
                      placeholder="Re-enter new password"
                    />
                  </div>
                </div>

                {passwordError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    Password updated successfully.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-500 active:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPassword && <Loader2 className="size-4 animate-spin" />}
                  Update password
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
