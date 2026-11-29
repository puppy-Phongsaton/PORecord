"use client";

import React, { useRef } from "react";
import { Icon } from "../dashboard/icons";
import { LoadingSpinner } from "../dashboard/loading-spinner";
import { RecordIcon } from "./icons";

type TopBarProps = {
  onToggleOpen: () => void;
  totalRecords: number;
  dataSource: "api" | "imported";
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  loading: boolean;
  saving: boolean;
  canExport: boolean;
  onSync: () => void;
  onFileSelected: (file: File) => void;
  onExport: () => void;
  onAddNew: () => void;
};

export function TopBar({
  onToggleOpen,
  totalRecords,
  dataSource,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  loading,
  saving,
  canExport,
  onSync,
  onFileSelected,
  onExport,
  onAddNew,
}: TopBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header
      style={{
        minHeight: 60,
        width: "100%",
        background: "white",
        borderBottom: "1px solid #e8ecf2",
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        padding: "10px 24px",
        gap: 12,
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        onClick={onToggleOpen}
        style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#64748b",
        }}
      >
        <Icon.menu />
      </button>

      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
            บันทึกข้อมูล PO (Record)
          </p>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: "2px 9px",
              borderRadius: 20,
              background: dataSource === "api" ? "#eef5fb" : "#f0faf4",
              color: dataSource === "api" ? "#3d5a73" : "#2d7a5a",
            }}
          >
            {dataSource === "api" ? "API: /api/PoCheck" : "นำเข้าจากไฟล์ Excel"}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: "#94a3b8" }}>
          แสดงข้อมูลทั้งหมดจาก /api/PoCheck ({totalRecords.toLocaleString("en-US")} รายการ) · แสดงเฉพาะคอลัมน์ที่มีข้อมูลและกดดูรายละเอียดเพิ่มเติมได้
        </p>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
          maxWidth: "100%",
          minWidth: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>
            วันที่เริ่มต้น
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: 9,
              border: "1px solid #dde3ea",
              fontSize: 12.5,
              color: "#334155",
              background: "#f8fafc",
              outline: "none",
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>
            วันที่สิ้นสุด
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: 9,
              border: "1px solid #dde3ea",
              fontSize: 12.5,
              color: "#334155",
              background: "#f8fafc",
              outline: "none",
            }}
          />
        </div>

        <button
          type="button"
          onClick={onSync}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            background: "#1db124",
            color: "white",
            border: "none",
            borderRadius: 9,
            fontSize: 12.5,
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.75 : 1,
          }}
        >
          {loading ? <LoadingSpinner size={12} color="white" /> : <RecordIcon.refresh />}
          {loading ? "กำลังโหลด..." : "Sync Data"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onFileSelected(file);
          }}
          style={{ display: "none" }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={saving}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 12px",
            borderRadius: 9,
            border: "1px solid #dde3ea",
            background: "white",
            color: "#334155",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RecordIcon.upload /> นำเข้า Excel
        </button>

        <button
          type="button"
          onClick={onExport}
          disabled={!canExport}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 12px",
            borderRadius: 9,
            border: "1px solid #dde3ea",
            background: "white",
            color: "#334155",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: !canExport ? "not-allowed" : "pointer",
            opacity: !canExport ? 0.5 : 1,
          }}
        >
          <Icon.download /> ส่งออก Excel
        </button>

        <button
          type="button"
          onClick={onAddNew}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 14px",
            borderRadius: 9,
            border: "none",
            background: "#3d5a73",
            color: "white",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RecordIcon.plus /> เพิ่ม Record
        </button>
      </div>
    </header>
  );
}
