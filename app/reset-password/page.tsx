"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { authAPI } from "@/lib/api";
import LoadingSpinner from "@/components/LoadingSpinner";

interface ResetPasswordForm {
  password: string;
  confirmPassword: string;
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordForm>();

  const password = watch("password");

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) {
      setError("Invalid or missing reset token");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authAPI.resetPassword(token, data.password);

      if (response.success) {
        alert("Password reset successful! Redirecting to login...");
        router.push("/login");
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md w-full p-8 text-center">
          <h1 className="font-industrial text-3xl text-danger-500 mb-4">
            INVALID TOKEN
          </h1>
          <p className="text-diesel-400 font-mono text-sm mb-6">
            The reset token is missing or invalid.
          </p>
          <Link href="/forgot-password">
            <button className="btn-primary">REQUEST NEW LINK</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card max-w-md w-full p-8 relative corner-accent"
      >
        <div className="text-center mb-8">
          <h1 className="font-industrial text-4xl text-warning-500 mb-2">
            RESET PASSWORD
          </h1>
          <p className="text-diesel-400 font-mono text-sm">
            Enter your new password
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-danger-500/10 border-2 border-danger-500 p-4 mb-6"
          >
            <p className="text-danger-500 font-mono text-sm">{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
              New Password
            </label>
            <input
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
              type="password"
              className="input-field"
              placeholder="••••••••"
              disabled={loading}
            />
            {errors.password && (
              <p className="text-danger-500 text-xs mt-1 font-mono">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
              Confirm New Password
            </label>
            <input
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) =>
                  value === password || "Passwords do not match",
              })}
              type="password"
              className="input-field"
              placeholder="••••••••"
              disabled={loading}
            />
            {errors.confirmPassword && (
              <p className="text-danger-500 text-xs mt-1 font-mono">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? <LoadingSpinner size="sm" /> : "RESET PASSWORD"}
          </button>
        </form>

        <Link href="/login">
          <button className="mt-6 text-diesel-500 hover:text-diesel-300 font-mono text-sm w-full">
            ← Back to Login
          </button>
        </Link>
      </motion.div>
    </div>
  );
}
