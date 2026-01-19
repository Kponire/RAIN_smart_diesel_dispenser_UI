import { format } from "date-fns";

export const PRICE_PER_LITRE = 1000; // ₦1000 per litre

export const formatCurrency = (amount: number): string => {
  return `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "MMM dd, yyyy HH:mm");
};

export const validatePin = (pin: string): boolean => {
  return /^\d{4}$/.test(pin);
};

export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const generateRFIDUuid = (): string => {
  return (
    "RFID-" +
    Array.from({ length: 12 }, () =>
      Math.random().toString(36).charAt(2).toUpperCase()
    ).join("")
  );
};

export const calculateTotal = (litres: number): number => {
  return litres * PRICE_PER_LITRE;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
};

export const cn = (...classes: (string | boolean | undefined)[]): string => {
  return classes.filter(Boolean).join(" ");
};
