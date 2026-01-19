"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { authAPI } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import LoadingSpinner from "@/components/LoadingSpinner";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.login(data.email, data.password);

      if (response.success && response.user && response.token) {
        setAuth(response.user, response.token);
        router.push("/user");
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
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
        <div className="scan-line" style={{ top: "30%" }} />

        <div className="text-center mb-8">
          <h1 className="font-industrial text-4xl text-warning-500 mb-2">
            LOGIN
          </h1>
          <p className="text-diesel-400 font-mono text-sm">
            Access your account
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
              Email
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

          <div>
            <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
              Password
            </label>
            <input
              {...register("password", {
                required: "Password is required",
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

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-warning-500 hover:text-warning-400 font-mono text-sm"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? <LoadingSpinner size="sm" /> : "LOGIN"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-diesel-400 font-mono text-sm">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="text-warning-500 hover:text-warning-400"
            >
              Register here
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
