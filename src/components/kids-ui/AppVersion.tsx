"use client";

import { useState } from "react";
import { APP_VERSION, applyUpdate, builtDate, checkForUpdate, type UpdateStatus } from "@/services/offline/app-update";

const NOTE: Record<UpdateStatus, string> = {
  latest: "Bé đang dùng bản mới nhất.",
  available: "Có bản mới! Bấm cập nhật để dùng ngay, hoặc bản mới sẽ tự dùng từ lần mở app sau.",
  offline: "Không kết nối được. Bố mẹ thử lại khi có mạng nhé.",
};

/** For parents: which version is running, and a button to check for a newer one. */
export function AppVersion() {
  const [status, setStatus] = useState<UpdateStatus | "checking" | "updating" | null>(null);
  const date = builtDate();

  return (
    <section className="border-b border-slate-100 py-4" aria-label="Phiên bản app">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-slate-700">Phiên bản app</h3>
          <p className="text-sm text-slate-500">
            Bản {APP_VERSION}
            {date && `, ngày ${date}`}. App tự kiểm tra bản mới mỗi ngày.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {status === "available" || status === "updating" ? (
            <button
              type="button"
              disabled={status === "updating"}
              onClick={() => {
                setStatus("updating");
                void applyUpdate();
              }}
              className="min-h-11 rounded-full bg-emerald-600 px-4 text-sm font-bold text-white disabled:opacity-60"
            >
              {status === "updating" ? "Đang cập nhật…" : "Cập nhật ngay"}
            </button>
          ) : (
            <button
              type="button"
              disabled={status === "checking"}
              onClick={async () => {
                setStatus("checking");
                setStatus(await checkForUpdate());
              }}
              className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700 disabled:opacity-60"
            >
              {status === "checking" ? "Đang kiểm tra…" : "Kiểm tra bản mới"}
            </button>
          )}
        </div>
      </div>
      {status && status !== "checking" && status !== "updating" && (
        <p className={`mt-2 text-sm ${status === "available" ? "font-semibold text-emerald-700" : "text-slate-500"}`} role="status">
          {NOTE[status]}
        </p>
      )}
    </section>
  );
}
