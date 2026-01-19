"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useAuthStore, useAdminStore } from "@/lib/store";
import { adminAPI, authAPI } from "@/lib/api";
import { User, RFID, Transaction, DashboardStats } from "@/lib/types";
import { formatCurrency, formatDate, generateRFIDUuid } from "@/lib/utils";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatusIndicator from "@/components/StatusIndicator";

export default function AdminPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const { selectedTab, setSelectedTab } = useAdminStore();

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [rfids, setRfids] = useState<RFID[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState("");

  // Login state
  const [showLogin, setShowLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    if (token) {
      setIsAdmin(true);
      setShowLogin(false);
      loadDashboardData();
    } else {
      setLoading(false);
      setShowLogin(false);
    }
  }, []);

  const handleAdminLogin = async () => {
    setLoggingIn(true);
    setError("");

    try {
      const response = await authAPI.adminLogin(email, password);

      if (response.success && response.token) {
        localStorage.setItem("adminToken", response.token);
        setIsAdmin(true);
        setShowLogin(false);
        loadDashboardData();
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Admin login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, rfidsData, transactionsData] =
        await Promise.all([
          adminAPI.getDashboardStats(),
          adminAPI.getUsers(),
          adminAPI.getRFIDs(),
          adminAPI.getAllTransactions(),
        ]);
      setStats(statsData);
      setUsers(usersData);
      setRfids(rfidsData);
      setTransactions(transactionsData);
    } catch (err) {
      console.error("Failed to load dashboard data", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await adminAPI.deleteUser(userId);
      setUsers(users.filter((u) => u.id !== userId));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete user");
    }
  };

  const handleUpdateUser = async (userId: string, data: Partial<User>) => {
    try {
      const updated = await adminAPI.updateUser(userId, data);
      setUsers(users.map((u) => (u.id === userId ? updated : u)));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update user");
    }
  };

  const handleCreateRFID = async () => {
    const uuid = generateRFIDUuid();
    try {
      const newRfid = await adminAPI.createRFID(uuid);
      setRfids([...rfids, newRfid]);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create RFID");
    }
  };

  const handleDeleteRFID = async (rfidId: string) => {
    if (!confirm("Are you sure you want to delete this RFID?")) return;

    try {
      await adminAPI.deleteRFID(rfidId);
      setRfids(rfids.filter((r) => r.id !== rfidId));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete RFID");
    }
  };

  const handleAssignRFID = async (rfidId: string, userId: string) => {
    try {
      const updated = await adminAPI.assignRFID(rfidId, userId);
      setRfids(rfids.map((r) => (r.id === rfidId ? updated : r)));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to assign RFID");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsAdmin(false);
    setShowLogin(true);
    clearAuth();
  };

  if (showLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card max-w-md w-full p-8 relative corner-accent"
        >
          <div className="text-center mb-8">
            <h1 className="font-industrial text-4xl text-danger-500 mb-2">
              ADMIN ACCESS
            </h1>
            <p className="text-diesel-400 font-mono text-sm">
              Restricted Area - Authentication Required
            </p>
          </div>

          {error && (
            <div className="bg-danger-500/10 border-2 border-danger-500 p-4 mb-6">
              <p className="text-danger-500 font-mono text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="admin@diesel.com"
              />
            </div>

            <div>
              <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            onClick={handleAdminLogin}
            className="btn-danger w-full mb-4"
            disabled={loggingIn}
          >
            {loggingIn ? <LoadingSpinner size="sm" /> : "AUTHENTICATE"}
          </button>

          <Link href="/">
            <button className="text-diesel-500 hover:text-diesel-300 font-mono text-sm w-full">
              ← Back to Home
            </button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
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
            <h1 className="industrial-header text-4xl">ADMIN PANEL</h1>
            <StatusIndicator status="danger" label="ADMIN" />
          </div>
          <p className="text-diesel-400 font-mono">
            System Administration Dashboard
          </p>
        </motion.div>

        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6 border-l-4 border-success-500"
            >
              <div className="text-diesel-400 font-mono text-sm uppercase mb-2">
                Total Users
              </div>
              <div className="font-industrial text-3xl text-success-500">
                {stats.totalUsers}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-6 border-l-4 border-warning-500"
            >
              <div className="text-diesel-400 font-mono text-sm uppercase mb-2">
                Transactions
              </div>
              <div className="font-industrial text-3xl text-warning-500">
                {stats.totalTransactions}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card p-6 border-l-4 border-danger-500"
            >
              <div className="text-diesel-400 font-mono text-sm uppercase mb-2">
                Revenue
              </div>
              <div className="font-industrial text-2xl text-danger-500">
                {formatCurrency(stats.totalRevenue)}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card p-6 border-l-4 border-diesel-500"
            >
              <div className="text-diesel-400 font-mono text-sm uppercase mb-2">
                Active RFIDs
              </div>
              <div className="font-industrial text-3xl text-diesel-300">
                {stats.activeRFIDs}
              </div>
            </motion.div>
          </div>
        )}

        <div className="card mb-8">
          <div className="flex border-b-2 border-diesel-700">
            {(["users", "transactions", "rfids"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`flex-1 py-4 px-6 font-industrial text-xl uppercase tracking-wider transition-all ${
                  selectedTab === tab
                    ? "bg-diesel-700 text-warning-500 border-b-4 border-warning-500"
                    : "text-diesel-400 hover:text-diesel-200 hover:bg-diesel-800/50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {selectedTab === "users" && (
                <motion.div
                  key="users"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-industrial text-2xl text-diesel-300">
                      REGISTERED USERS
                    </h2>
                    <span className="text-diesel-500 font-mono text-sm">
                      {users.length} total
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full font-mono text-sm">
                      <thead>
                        <tr className="border-b-2 border-diesel-600">
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Name
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Email
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Balance
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            RFID
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr
                            key={user.id}
                            className="border-b border-diesel-700 hover:bg-diesel-800/50"
                          >
                            <td className="py-3 px-2 text-diesel-200">
                              {user.fullName}
                            </td>
                            <td className="py-3 px-2 text-diesel-300">
                              {user.email}
                            </td>
                            <td className="py-3 px-2 text-success-500">
                              {formatCurrency(user.balance)}
                            </td>
                            <td className="py-3 px-2">
                              {user.rfidUuid ? (
                                <span className="badge badge-success">
                                  {user.rfidUuid}
                                </span>
                              ) : (
                                <span className="text-diesel-500">None</span>
                              )}
                            </td>
                            <td className="py-3 px-2">
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-danger-500 hover:text-danger-400 text-xs"
                              >
                                DELETE
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {selectedTab === "transactions" && (
                <motion.div
                  key="transactions"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-industrial text-2xl text-diesel-300">
                      ALL TRANSACTIONS
                    </h2>
                    <span className="text-diesel-500 font-mono text-sm">
                      {transactions.length} total
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full font-mono text-sm">
                      <thead>
                        <tr className="border-b-2 border-diesel-600">
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Date
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Customer
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Litres
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Amount
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((transaction) => (
                          <tr
                            key={transaction.id}
                            className="border-b border-diesel-700 hover:bg-diesel-800/50"
                          >
                            <td className="py-3 px-2 text-diesel-300">
                              {formatDate(transaction.createdAt)}
                            </td>
                            <td className="py-3 px-2 text-diesel-200">
                              {transaction.userName}
                            </td>
                            <td className="py-3 px-2 text-diesel-200">
                              {transaction.litres}L
                            </td>
                            <td className="py-3 px-2 text-warning-500">
                              {formatCurrency(transaction.amount)}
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
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {selectedTab === "rfids" && (
                <motion.div
                  key="rfids"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-industrial text-2xl text-diesel-300">
                      RFID CARDS
                    </h2>
                    <button onClick={handleCreateRFID} className="btn-primary">
                      + NEW RFID
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full font-mono text-sm">
                      <thead>
                        <tr className="border-b-2 border-diesel-600">
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            UUID
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Assigned To
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Status
                          </th>
                          <th className="text-left py-3 px-2 text-diesel-400 uppercase">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {rfids.map((rfid) => (
                          <tr
                            key={rfid.id}
                            className="border-b border-diesel-700 hover:bg-diesel-800/50"
                          >
                            <td className="py-3 px-2 text-warning-500 font-bold">
                              {rfid.uuid}
                            </td>
                            <td className="py-3 px-2 text-diesel-300">
                              {rfid.userId
                                ? users.find((u) => u.id === rfid.userId)
                                    ?.fullName || "Unknown"
                                : "Unassigned"}
                            </td>
                            <td className="py-3 px-2">
                              <span
                                className={`badge ${
                                  rfid.isActive
                                    ? "badge-success"
                                    : "badge-danger"
                                }`}
                              >
                                {rfid.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="py-3 px-2 flex gap-2">
                              {!rfid.userId && (
                                <select
                                  onChange={(e) =>
                                    handleAssignRFID(rfid.id, e.target.value)
                                  }
                                  className="bg-diesel-700 text-diesel-200 px-2 py-1 text-xs border border-diesel-600"
                                >
                                  <option value="">Assign...</option>
                                  {users
                                    .filter((u) => !u.rfidUuid)
                                    .map((user) => (
                                      <option key={user.id} value={user.id}>
                                        {user.fullName}
                                      </option>
                                    ))}
                                </select>
                              )}
                              <button
                                onClick={() => handleDeleteRFID(rfid.id)}
                                className="text-danger-500 hover:text-danger-400 text-xs"
                              >
                                DELETE
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
