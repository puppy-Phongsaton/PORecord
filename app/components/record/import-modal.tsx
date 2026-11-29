"use client";

import { LoadingSpinner } from "../dashboard/loading-spinner";
import { RecordIcon } from "./icons";

type ImportModalProps = {
  fileName: string;
  recordCount: number;
  skippedEmptyRows: number;
  saving: boolean;
  onCancel: () => void;
  onConfirm: (mode: "append" | "replace") => void;
};

export function ImportModal({
  fileName,
  recordCount,
  skippedEmptyRows,
  saving,
  onCancel,
  onConfirm,
}: ImportModalProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 55,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(30,41,59,.28)",
          backdropFilter: "blur(3px)",
        }}
        onClick={() => !saving && onCancel()}
      />
      <div
        style={{
          position: "relative",
          background: "white",
          borderRadius: 16,
          padding: 22,
          width: "100%",
          maxWidth: 460,
          boxShadow: "0 20px 60px rgba(0,0,0,.16)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "#eef5fb",
              color: "#3d5a73",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <RecordIcon.fileSheet />
          </span>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
              นำเข้าข้อมูลจากไฟล์ Excel
            </h3>
            <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>{fileName}</p>
          </div>
        </div>

        <p style={{ fontSize: 13, color: "#475569", margin: "10px 0 18px", lineHeight: 1.5 }}>
          พบข้อมูล PO ที่สมบูรณ์ทั้งหมด <strong>{recordCount}</strong> รายการ
          {skippedEmptyRows > 0
            ? ` (ข้ามแถวที่ไม่มีข้อมูลหลัก ${skippedEmptyRows} แถว)`
            : ""}{" "}
          ต้องการนำเข้าแบบใด?
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            style={{
              padding: "8px 14px",
              borderRadius: 9,
              border: "1px solid #dde3ea",
              background: "white",
              color: "#64748b",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onConfirm("append")}
            style={{
              padding: "8px 16px",
              borderRadius: 9,
              border: "1px solid #3d5a73",
              background: "#eef3f8",
              color: "#2a4a62",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            เพิ่มต่อจากรายการเดิม
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onConfirm("replace")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 16px",
              borderRadius: 9,
              border: "none",
              background: "#3d5a73",
              color: "white",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {saving && <LoadingSpinner size={12} color="white" />}
            แทนที่ข้อมูลทั้งหมด
          </button>
        </div>
      </div>
    </div>
  );
}
