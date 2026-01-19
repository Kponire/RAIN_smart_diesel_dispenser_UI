"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { authAPI } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import LoadingSpinner from "@/components/LoadingSpinner";

interface RegisterForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  pin: string;
  confirmPin: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch("password");
  const pin = watch("pin");

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.register({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        pin: data.pin,
      });

      if (response.success && response.user && response.token) {
        setAuth(response.user, response.token);
        router.push("/user");
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed");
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
        <div className="scan-line" style={{ top: "20%" }} />

        <div className="text-center mb-8">
          <h1 className="font-industrial text-4xl text-warning-500 mb-2">
            REGISTER
          </h1>
          <p className="text-diesel-400 font-mono text-sm">
            Create your account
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
              Full Name
            </label>
            <input
              {...register("fullName", { required: "Full name is required" })}
              className="input-field"
              placeholder="John Doe"
              disabled={loading}
            />
            {errors.fullName && (
              <p className="text-danger-500 text-xs mt-1 font-mono">
                {errors.fullName.message}
              </p>
            )}
          </div>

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
              Confirm Password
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

          <div>
            <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
              4-Digit PIN
            </label>
            <input
              {...register("pin", {
                required: "PIN is required",
                pattern: {
                  value: /^\d{4}$/,
                  message: "PIN must be exactly 4 digits",
                },
              })}
              type="password"
              maxLength={4}
              className="input-field"
              placeholder="••••"
              disabled={loading}
            />
            {errors.pin && (
              <p className="text-danger-500 text-xs mt-1 font-mono">
                {errors.pin.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
              Confirm PIN
            </label>
            <input
              {...register("confirmPin", {
                required: "Please confirm your PIN",
                validate: (value) => value === pin || "PINs do not match",
              })}
              type="password"
              maxLength={4}
              className="input-field"
              placeholder="••••"
              disabled={loading}
            />
            {errors.confirmPin && (
              <p className="text-danger-500 text-xs mt-1 font-mono">
                {errors.confirmPin.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary w-full mt-6"
            disabled={loading}
          >
            {loading ? <LoadingSpinner size="sm" /> : "CREATE ACCOUNT"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-diesel-400 font-mono text-sm">
            Already have an account?{" "}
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
