"use client";
import clsx from "clsx";
import { MdClose } from "react-icons/md";
import { ToastProps } from "./toast.types";
import { useMemo } from "react";

export const ToastBase = ({ id, message, type, onClose }: ToastProps) => {
  const colors = useMemo(
    () => ({
      "bg-green-700": type === "success",
      "bg-red-700": type === "error",
      "bg-yellow-400 text-black": type === "warning",
      "bg-cyan-700": type === "info",
    }),
    [type]
  );

  return (
    <div
      className={clsx(
        "flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-lg min-w-[260px] text-white animate-fade-in-up",
        colors
      )}
    >
      <span className="font-medium">{message}</span>
      <button
        onClick={() => onClose(id)}
        aria-label="Fechar aviso"
        className="text-white/80 hover:text-white transition-colors"
      >
        <MdClose size={20} className="cursor-pointer" />
      </button>
    </div>
  );
};
