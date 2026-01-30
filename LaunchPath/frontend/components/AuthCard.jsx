"use client";

import { useState } from "react";

export default function AuthCard({
  title,
  subtitle,
  fields,
  onSubmit,
  submitLabel,
  isLoading,
  error,
  showPassword = true,
}) {
  const [formData, setFormData] = useState(
    fields.reduce((acc, field) => ({ ...acc, [field.name]: "" }), {})
  );
  const [showPasswordFields, setShowPasswordFields] = useState(
    fields.reduce((acc, field) => ({ ...acc, [field.name]: false }), {})
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const togglePasswordVisibility = (fieldName) => {
    setShowPasswordFields((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-4">
      <div className="card-elevated max-w-md w-full p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name}>
              <label htmlFor={field.name} className="label">
                {field.label}
              </label>
              <div className="relative">
                <input
                  id={field.name}
                  type={
                    field.type === "password"
                      ? showPasswordFields[field.name]
                        ? "text"
                        : "password"
                      : field.type
                  }
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="input"
                  required={field.required !== false}
                />
                {field.type === "password" && (
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility(field.name)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    aria-label={
                      showPasswordFields[field.name]
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPasswordFields[field.name] ? "Hide" : "Show"}
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Loading..." : submitLabel}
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
      </div>
    </div>
  );
}
