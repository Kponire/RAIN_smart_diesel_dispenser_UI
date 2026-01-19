"use client";

interface StatusIndicatorProps {
  status: "active" | "warning" | "danger" | "idle";
  label?: string;
  size?: "sm" | "md" | "lg";
}

export default function StatusIndicator({
  status,
  label,
  size = "md",
}: StatusIndicatorProps) {
  const sizeClasses = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4",
  };

  const statusClasses = {
    active: "status-active",
    warning: "status-warning",
    danger: "status-danger",
    idle: "bg-diesel-600",
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`status-indicator ${sizeClasses[size]} ${statusClasses[status]}`}
      />
      {label && (
        <span className="text-sm font-mono uppercase tracking-wider text-diesel-300">
          {label}
        </span>
      )}
    </div>
  );
}
