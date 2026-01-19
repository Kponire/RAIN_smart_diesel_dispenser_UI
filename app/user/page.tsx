"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { userAPI } from "@/lib/api";
import { Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatusIndicator from "@/components/StatusIndicator";

export default function UserPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, clearAuth, updateBalance } = useAuthStore();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [showRecharge, setShowRecharge] = useState(false);
  const [recharging, setRecharging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.push("/login");
      return;
    }

    const action = searchParams.get("action");
    if (action === "recharge") {
      setShowRecharge(true);
    }

    loadTransactions();
  }, [isAuthenticated, user, router, searchParams]);

  const loadTransactions = async () => {
    if (!user) return;

    try {
      const data = await userAPI.getTransactions(user.id);
      setTransactions(data);
    } catch (err) {
      console.error("Failed to load transactions", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async () => {
    if (!user || !rechargeAmount || parseFloat(rechargeAmount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setRecharging(true);
    setError("");

    try {
      const response = await userAPI.recharge({
        userId: user.id,
        amount: parseFloat(rechargeAmount),
      });

      if (response.success) {
        updateBalance(response.newBalance);
        setRechargeAmount("");
        setShowRecharge(false);
        alert(
          `Account recharged successfully! New balance: ${formatCurrency(
            response.newBalance
          )}`
        );
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Recharge failed");
    } finally {
      setRecharging(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link href="/">
            <button className="text-diesel-500 hover:text-diesel-300 font-mono text-sm">
              ← Back to Home
            </button>
          </Link>
          <button onClick={handleLogout} className="btn-danger">
            LOGOUT
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <h1 className="industrial-header text-4xl">USER DASHBOARD</h1>
            <StatusIndicator status="active" label="ACTIVE" />
          </div>
          <p className="text-diesel-400 font-mono">
            Welcome back, {user.fullName}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6 border-l-4 border-success-500"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-diesel-400 font-mono text-sm uppercase">
                Balance
              </span>
              <div className="status-active w-2 h-2" />
            </div>
            <div className="font-industrial text-3xl text-success-500">
              {formatCurrency(user.balance)}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6 border-l-4 border-warning-500"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-diesel-400 font-mono text-sm uppercase">
                Transactions
              </span>
              <div className="status-warning w-2 h-2" />
            </div>
            <div className="font-industrial text-3xl text-warning-500">
              {transactions.length}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6 border-l-4 border-diesel-500"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-diesel-400 font-mono text-sm uppercase">
                RFID Status
              </span>
              <div
                className={
                  user.rfidUuid
                    ? "status-active w-2 h-2"
                    : "status-danger w-2 h-2"
                }
              />
            </div>
            <div className="font-mono text-lg text-diesel-300">
              {user.rfidUuid ? "Linked" : "Not Linked"}
            </div>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <button
              onClick={() => setShowRecharge(!showRecharge)}
              className="btn-primary w-full mb-4"
            >
              {showRecharge ? "CANCEL RECHARGE" : "RECHARGE ACCOUNT"}
            </button>

            {showRecharge && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="card p-6"
              >
                <h3 className="font-industrial text-2xl text-warning-500 mb-4">
                  RECHARGE ACCOUNT
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-diesel-300 font-mono text-sm mb-2">
                      Amount (₦)
                    </label>
                    <input
                      type="number"
                      value={rechargeAmount}
                      onChange={(e) => setRechargeAmount(e.target.value)}
                      className="input-field"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </div>

                  {error && (
                    <div className="bg-danger-500/10 border-2 border-danger-500 p-3">
                      <p className="text-danger-500 font-mono text-sm">
                        {error}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleRecharge}
                    className="btn-success w-full"
                    disabled={recharging || !rechargeAmount}
                  >
                    {recharging ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      "CONFIRM RECHARGE"
                    )}
                  </button>
                  <p className="text-diesel-500 text-xs font-mono text-center">
                    * This is a demo system with dummy balance
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="card p-6"
          >
            <h3 className="font-industrial text-2xl text-diesel-300 mb-4">
              ACCOUNT INFO
            </h3>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between">
                <span className="text-diesel-400">Email:</span>
                <span className="text-diesel-200">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-diesel-400">Name:</span>
                <span className="text-diesel-200">{user.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-diesel-400">User ID:</span>
                <span className="text-diesel-200">
                  {user.id.substring(0, 12)}...
                </span>
              </div>
              {user.rfidUuid && (
                <div className="flex justify-between">
                  <span className="text-diesel-400">RFID:</span>
                  <span className="text-success-500">{user.rfidUuid}</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card p-6"
        >
          <h3 className="font-industrial text-2xl text-diesel-300 mb-6">
            TRANSACTION HISTORY
          </h3>

          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-diesel-500 font-mono">No transactions yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full font-mono text-sm">
                <thead>
                  <tr className="border-b-2 border-diesel-600">
                    <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                      Date
                    </th>
                    <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                      Litres
                    </th>
                    <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                      Amount
                    </th>
                    <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                      Balance
                    </th>
                    <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction, idx) => (
                    <motion.tr
                      key={transaction.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="border-b border-diesel-700 hover:bg-diesel-800/50"
                    >
                      <td className="py-3 px-2 text-diesel-300">
                        {formatDate(transaction.createdAt)}
                      </td>
                      <td className="py-3 px-2 text-diesel-200">
                        {transaction.litres}L
                      </td>
                      <td className="py-3 px-2 text-danger-500">
                        -{formatCurrency(transaction.amount)}
                      </td>
                      <td className="py-3 px-2 text-success-500">
                        {formatCurrency(transaction.newBalance)}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`badge ${
                            transaction.status === "completed"
                              ? "badge-success"
                              : transaction.status === "failed"
                              ? "badge-danger"
                              : "badge-warning"
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
