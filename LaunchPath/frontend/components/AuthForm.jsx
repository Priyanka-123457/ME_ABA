"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "../lib/api";

export default function AuthForm({ mode }) {
  const router = useRouter();
  const isLogin = mode === "login";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "founder"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email: form.email, password: form.password }
        : {
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role
          };

      const { data } = await api.post(endpoint, payload);
      if (typeof window !== "undefined" && data?.token) {
        window.localStorage.setItem("lp_token", data.token);
        if (data.user) {
          try {
            window.localStorage.setItem("lp_user", JSON.stringify(data.user));
          } catch (e) {
            // ignore storage errors
          }
        }
      }
      router.push("/dashboard");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Unable to process request.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-4">
      <div className="card-elevated max-w-md w-full p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">
            {isLogin ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-gray-600 text-sm">
            {isLogin
              ? "Access your LaunchPath workspace"
              : "Set up a profile as a founder, mentor, or investor"}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div className="space-y-2">
                <label htmlFor="name" className="label">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Your full name"
                  className="input"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="role" className="label">
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="founder">Founder</option>
                  <option value="mentor">Mentor</option>
                  <option value="investor">Investor</option>
                </select>
              </div>
            </>
          )}
          <div className="space-y-2">
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
              className="input"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              placeholder="••••••"
              className="input"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Loading..." : isLogin ? "Log in" : "Create account"}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-300"></div>
          <span className="text-xs text-gray-500">or continue with</span>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>

        {/* Social Placeholder */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="btn-ghost py-2 text-sm font-medium"
            aria-label="Sign in with Google"
          >
            Google
          </button>
          <button
            type="button"
            className="btn-ghost py-2 text-sm font-medium"
            aria-label="Sign in with GitHub"
          >
            GitHub
          </button>
        </div>

        {/* Auth Link */}
        <p className="text-center text-sm text-gray-600">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <Link
            href={isLogin ? "/auth/signup" : "/auth/login"}
            className="font-semibold text-[#0ea5e9] hover:text-[#0369a1]"
          >
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        </p>
      </div>
    </div>
  );
}
