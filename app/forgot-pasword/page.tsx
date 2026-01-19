"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { authAPI } from "@/lib/api";
import LoadingSpinner from "@/components/LoadingSpinner";

interface ForgotPasswordForm {
  email: string;
}

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>();

  const onSubmit = async (data: ForgotPasswordForm) => {
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await authAPI.forgotPassword(data.email);

      if (response.success) {
        setSuccess(true);
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card max-w-md w-full p-8 relative corner-accent"
      >
        <div className="text-center mb-8">
          <h1 className="font-industrial text-4xl text-warning-500 mb-2">
            FORGOT PASSWORD
          </h1>
          <p className="text-diesel-400 font-mono text-sm">
            Enter your email to receive reset instructions
          </p>
        </div>

        {success && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-success-500/10 border-2 border-success-500 p-4 mb-6"
          >
            <p className="text-success-500 font-mono text-sm">
              Password reset link has been sent to your email. Check your inbox.
            </p>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-danger-500/10 border-2 border-danger-500 p-4 mb-6"
          >
            <p className="text-danger-500 font-mono text-sm">{error}</p>
          </motion.div>
        )}

        {!success && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
                Email Address
              </label>
              <input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email address",
                  },
                })}
                type="email"
                className="input-field"
                placeholder="john@example.com"
                disabled={loading}
              />
              {errors.email && (
                <p className="text-danger-500 text-xs mt-1 font-mono">
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? <LoadingSpinner size="sm" /> : "SEND RESET LINK"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center space-y-2">
          <p className="text-diesel-400 font-mono text-sm">
            Remember your password?{" "}
            <Link
              href="/login"
              className="text-warning-500 hover:text-warning-400"
            >
              Login here
            </Link>
          </p>
        </div>

        <Link href="/">
          <button className="mt-4 text-diesel-500 hover:text-diesel-300 font-mono text-sm w-full">
            ← Back to Home
          </button>
        </Link>
      </motion.div>
    </div>
  );
}
