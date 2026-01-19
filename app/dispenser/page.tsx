"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { authAPI, transactionAPI, userAPI } from "@/lib/api";
import { useDispenserStore, useAuthStore } from "@/lib/store";
import { useWebSocket } from "@/lib/hooks/useWebSocket";
import { User, Transaction } from "@/lib/types";
import { formatCurrency, calculateTotal, PRICE_PER_LITRE } from "@/lib/utils";
import StatusIndicator from "@/components/StatusIndicator";
import Receipt from "@/components/Receipt";
import LoadingSpinner from "@/components/LoadingSpinner";

type DispenserStep =
  | "welcome"
  | "pin"
  | "transaction"
  | "processing"
  | "success";

export default function DispenserPage() {
  const router = useRouter();
  const [step, setStep] = useState<DispenserStep>("welcome");
  const [rfidUser, setRfidUser] = useState<User | null>(null);
  const [pin, setPin] = useState("");
  const [litres, setLitres] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedTransaction, setCompletedTransaction] =
    useState<Transaction | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const { rfidScanned, setRfidScanned, setProcessing, reset } =
    useDispenserStore();
  const setAuth = useAuthStore((state) => state.setAuth);

  // WebSocket for RFID scanning
  const { connected } = useWebSocket((message) => {
    if (message.type === "rfid_scanned" && message.data?.uuid) {
      handleRFIDScan(message.data.uuid);
    }
  });

  const handleRFIDScan = async (uuid: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.verifyRFID(uuid);

      if (response.success && response.user) {
        setRfidUser(response.user);
        setRfidScanned(uuid);
        setStep("pin");
      } else {
        setError(response.message || "Invalid RFID card");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "RFID verification failed");
      setTimeout(() => setError(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handlePINSubmit = async () => {
    if (!rfidUser || pin.length !== 4) return;

    setLoading(true);
    setError("");

    try {
      const response = await authAPI.verifyPin(rfidUser.id, pin);

      if (response.success) {
        setStep("transaction");
      } else {
        setError(response.message || "Invalid PIN");
        setPin("");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "PIN verification failed");
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!rfidUser || !litres || parseFloat(litres) <= 0) {
      setError("Please enter a valid amount of litres");
      return;
    }

    const litresAmount = parseFloat(litres);
    const totalCost = calculateTotal(litresAmount);

    if (totalCost > rfidUser.balance) {
      setError("Insufficient balance. Please recharge your account.");
      return;
    }

    setLoading(true);
    setError("");
    setStep("processing");
    setProcessing(true);

    try {
      const response = await transactionAPI.create({
        userId: rfidUser.id,
        litres: litresAmount,
        pin,
      });

      if (response.success && response.transaction) {
        setCompletedTransaction(response.transaction);
        setStep("success");

        // Update user balance
        setRfidUser({ ...rfidUser, balance: response.transaction.newBalance });
      } else {
        setError(response.message || "Transaction failed");
        setStep("transaction");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Transaction failed");
      setStep("transaction");
    } finally {
      setLoading(false);
      setProcessing(false);
    }
  };

  const handleRecharge = () => {
    if (rfidUser) {
      // Store user info for recharge page
      setAuth(rfidUser, "temp");
      router.push("/user?action=recharge");
    }
  };

  const handleExit = () => {
    setStep("welcome");
    setRfidUser(null);
    setPin("");
    setLitres("");
    setError("");
    setCompletedTransaction(null);
    reset();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <Link href="/">
          <button className="mb-4 text-diesel-500 hover:text-diesel-300 font-mono text-sm">
            ← Back to Home
          </button>
        </Link>

        <AnimatePresence mode="wait">
          {step === "welcome" && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card p-12 text-center relative corner-accent"
            >
              <div className="scan-line" />

              <StatusIndicator
                status={connected ? "active" : "danger"}
                label={connected ? "ONLINE" : "OFFLINE"}
                size="lg"
              />

              <div className="my-8">
                <h1 className="industrial-header mb-6">DIESEL DISPENSER</h1>
                <div className="h-1 bg-linear-to-r from-transparent via-warning-500 to-transparent mb-8" />

                <div className="space-y-6">
                  <div className="bg-diesel-900 border-2 border-warning-500/30 p-8">
                    <div className="flex items-center justify-center gap-4 mb-4">
                      <div className="w-16 h-16 border-4 border-warning-500 rounded-lg flex items-center justify-center">
                        <div className="w-10 h-10 bg-warning-500 rounded animate-pulse" />
                      </div>
                    </div>
                    <p className="font-industrial text-2xl text-warning-500 mb-2">
                      INSERT YOUR RFID CARD
                    </p>
                    <p className="text-diesel-400 font-mono text-sm">
                      Place your card on the reader to begin
                    </p>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-danger-500/10 border-2 border-danger-500 p-4"
                    >
                      <p className="text-danger-500 font-mono">{error}</p>
                    </motion.div>
                  )}

                  <button
                    onClick={() => handleRFIDScan("DEMO-RFID-001")}
                    className="btn-secondary text-sm"
                    disabled={loading}
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      "DEMO MODE - SCAN CARD"
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-xs font-mono text-diesel-500">
                <div>
                  <div className="mb-1">PRICE/LITRE</div>
                  <div className="text-warning-500">
                    {formatCurrency(PRICE_PER_LITRE)}
                  </div>
                </div>
                <div>
                  <div className="mb-1">STATUS</div>
                  <div className="text-success-500">OPERATIONAL</div>
                </div>
                <div>
                  <div className="mb-1">CONNECTION</div>
                  <div
                    className={
                      connected ? "text-success-500" : "text-danger-500"
                    }
                  >
                    {connected ? "ACTIVE" : "DISCONNECTED"}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === "pin" && rfidUser && (
            <motion.div
              key="pin"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-8 relative corner-accent"
            >
              <div className="text-center mb-8">
                <h2 className="font-industrial text-3xl text-success-500 mb-2">
                  CARD VERIFIED
                </h2>
                <p className="text-diesel-300 font-mono">
                  Welcome, {rfidUser.fullName}
                </p>
              </div>

              <div className="bg-diesel-900 border-2 border-warning-500/30 p-6 mb-6">
                <p className="font-industrial text-xl text-warning-500 mb-4">
                  ENTER YOUR PIN
                </p>
                <div className="flex gap-3 justify-center mb-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-12 h-12 border-2 ${
                        pin.length > i
                          ? "border-success-500 bg-success-500/20"
                          : "border-diesel-600"
                      } flex items-center justify-center`}
                    >
                      {pin.length > i && (
                        <div className="w-3 h-3 bg-success-500 rounded-full" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((num, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (num === "⌫") {
                          setPin(pin.slice(0, -1));
                        } else if (num !== "" && pin.length < 4) {
                          const newPin = pin + num;
                          setPin(newPin);
                          if (newPin.length === 4) {
                            setTimeout(() => handlePINSubmit(), 300);
                          }
                        }
                      }}
                      className={`${
                        num === "" ? "invisible" : "btn-secondary h-14 text-xl"
                      }`}
                      disabled={loading || num === ""}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-danger-500/10 border-2 border-danger-500 p-4 mb-4"
                >
                  <p className="text-danger-500 font-mono text-sm">{error}</p>
                </motion.div>
              )}

              <button onClick={handleExit} className="btn-danger w-full">
                CANCEL
              </button>
            </motion.div>
          )}

          {step === "transaction" && rfidUser && (
            <motion.div
              key="transaction"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-8 relative corner-accent"
            >
              <div className="text-center mb-8">
                <h2 className="font-industrial text-3xl text-success-500 mb-2">
                  AUTHENTICATED
                </h2>
                <p className="text-diesel-300 font-mono">{rfidUser.fullName}</p>
              </div>

              <div className="space-y-6">
                <div className="bg-diesel-900 border-l-4 border-success-500 p-6">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-diesel-400">
                      AVAILABLE BALANCE
                    </span>
                    <span className="font-industrial text-3xl text-success-500">
                      {formatCurrency(rfidUser.balance)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-diesel-300 font-mono text-sm mb-2 uppercase tracking-wider">
                    Enter Litres
                  </label>
                  <input
                    type="number"
                    value={litres}
                    onChange={(e) => setLitres(e.target.value)}
                    className="input-field text-2xl"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                  {litres && parseFloat(litres) > 0 && (
                    <div className="mt-2 flex justify-between text-sm font-mono">
                      <span className="text-diesel-400">Total Cost:</span>
                      <span className="text-warning-500 font-bold">
                        {formatCurrency(calculateTotal(parseFloat(litres)))}
                      </span>
                    </div>
                  )}
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-danger-500/10 border-2 border-danger-500 p-4"
                  >
                    <p className="text-danger-500 font-mono text-sm">{error}</p>
                  </motion.div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={handlePurchase}
                    className="btn-primary"
                    disabled={!litres || parseFloat(litres) <= 0 || loading}
                  >
                    {loading ? <LoadingSpinner size="sm" /> : "PURCHASE"}
                  </button>
                  <button onClick={handleRecharge} className="btn-secondary">
                    RECHARGE
                  </button>
                </div>

                <button onClick={handleExit} className="btn-danger w-full">
                  EXIT
                </button>
              </div>
            </motion.div>
          )}

          {step === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-12 text-center"
            >
              <LoadingSpinner size="lg" />
              <h2 className="font-industrial text-3xl text-warning-500 mt-8 mb-4 animate-pulse">
                PROCESSING TRANSACTION
              </h2>
              <p className="text-diesel-400 font-mono">Please wait...</p>
            </motion.div>
          )}

          {step === "success" && completedTransaction && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-8 text-center relative corner-accent"
            >
              <div className="mb-8">
                <div className="w-20 h-20 mx-auto mb-4 border-4 border-success-500 rounded-full flex items-center justify-center">
                  <span className="text-4xl text-success-500">✓</span>
                </div>
                <h2 className="font-industrial text-4xl text-success-500 mb-2">
                  TRANSACTION COMPLETE
                </h2>
                <p className="text-diesel-300 font-mono">
                  Fuel dispensing successful
                </p>
              </div>

              <div className="bg-diesel-900 border-2 border-success-500/30 p-6 mb-8 space-y-4">
                <div className="flex justify-between font-mono">
                  <span className="text-diesel-400">Litres Dispensed:</span>
                  <span className="text-diesel-100 font-bold">
                    {completedTransaction.litres}L
                  </span>
                </div>
                <div className="flex justify-between font-mono">
                  <span className="text-diesel-400">Amount Paid:</span>
                  <span className="text-warning-500 font-bold">
                    {formatCurrency(completedTransaction.amount)}
                  </span>
                </div>
                <div className="h-px bg-diesel-600" />
                <div className="flex justify-between font-mono text-lg">
                  <span className="text-diesel-300">New Balance:</span>
                  <span className="text-success-500 font-bold">
                    {formatCurrency(completedTransaction.newBalance)}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => setShowReceipt(true)}
                  className="btn-primary w-full"
                >
                  VIEW RECEIPT
                </button>
                <button onClick={handleExit} className="btn-secondary w-full">
                  EXIT
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {showReceipt && completedTransaction && (
          <Receipt
            transaction={completedTransaction}
            onClose={() => setShowReceipt(false)}
          />
        )}
      </div>
    </div>
  );
}
