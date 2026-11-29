"use client";

import React, { useState } from "react";
import { Icon } from "../dashboard/icons";
import { RecordIcon } from "./icons";
import {
  ColumnFilterMode,
  PO_COLUMN_GROUPS,
  PO_RECORD_COLUMNS,
  POColumnKey,
} from "./types";

type SearchBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  plantFilter: string;
  onPlantChange: (value: string) => void;
  plantOptions: string[];
  poTypeFilter: string;
  onPoTypeChange: (value: string) => void;
  poTypeOptions: string[];
  categoryFilter: string;
  onCategoryChange: (value: string) => void;
  categoryOptions: string[];
  statusFilter: string;
  onStatusChange: (value: string) => void;
  statusOptions: string[];
  rescheduleFilter: string;
  onRescheduleChange: (value: string) => void;
  rescheduleOptions: string[];
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  hasFilters: boolean;
  onClearFilters: () => void;
  activeGroup: ColumnFilterMode;
  onActiveGroupChange: (mode: ColumnFilterMode) => void;
  populatedColumnKeys: Set<POColumnKey>;
  hiddenCols: Set<POColumnKey>;
  visibleColumnsCount: number;
  onToggleColumn: (key: POColumnKey) => void;
  onSetHiddenCols: (next: Set<POColumnKey>) => void;
};

export function SearchBar({
  search,
  onSearchChange,
  plantFilter,
  onPlantChange,
  plantOptions,
  poTypeFilter,
  onPoTypeChange,
  poTypeOptions,
  categoryFilter,
  onCategoryChange,
  categoryOptions,
  statusFilter,
  onStatusChange,
  statusOptions,
  rescheduleFilter,
  onRescheduleChange,
  rescheduleOptions,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  hasFilters,
  onClearFilters,
  activeGroup,
  onActiveGroupChange,
  populatedColumnKeys,
  hiddenCols,
  visibleColumnsCount,
  onToggleColumn,
  onSetHiddenCols,
}: SearchBarProps) {
  const [showColumnMenu, setShowColumnMenu] = useState(false);

  const selectFilters = [
    { label: "Plant", val: plantFilter, set: onPlantChange, opts: plantOptions },
    { label: "PO Type", val: poTypeFilter, set: onPoTypeChange, opts: poTypeOptions },
    { label: "Category", val: categoryFilter, set: onCategoryChange, opts: categoryOptions },
    { label: "Status", val: statusFilter, set: onStatusChange, opts: statusOptions },
    {
      label: "Rescheduling Date",
      val: rescheduleFilter,
      set: onRescheduleChange,
      opts: rescheduleOptions,
    },
  ];

  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        border: "1px solid #e8ecf2",
        boxShadow: "0 1px 4px rgba(0,0,0,.04)",
        padding: "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        width: "100%",
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: "1 1 220px" }}>
          <label
            style={{
              display: "block",
              fontSize: 11,
              color: "#94a3b8",
              marginBottom: 5,
              fontWeight: 600,
            }}
          >
            ค้นหา (ทุกคอลัมน์)
          </label>
          <div style={{ position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#94a3b8",
                pointerEvents: "none",
              }}
            >
              <Icon.search />
            </span>
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="PO, Material, Plant, Category, Status..."
              style={{
                width: "100%",
                paddingLeft: 30,
                paddingRight: 12,
                paddingTop: 8,
                paddingBottom: 8,
                borderRadius: 9,
                border: "1px solid #dde3ea",
                fontSize: 13,
                color: "#334155",
                background: "#f8fafc",
                outline: "none",
              }}
            />
          </div>
        </div>

        {selectFilters.map((f) => (
          <div key={f.label} style={{ minWidth: 125 }}>
            <label
              style={{
                display: "block",
                fontSize: 11,
                color: "#94a3b8",
                marginBottom: 5,
                fontWeight: 600,
              }}
            >
              {f.label}
            </label>
            <select
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 9,
                border: "1px solid #dde3ea",
                fontSize: 13,
                color: "#334155",
                background: "#f8fafc",
                outline: "none",
              }}
            >
              <option value="">ทั้งหมด</option>
              {f.opts.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ))}

        <div>
          <label
            style={{
              display: "block",
              fontSize: 11,
              color: "#94a3b8",
              marginBottom: 5,
              fontWeight: 600,
            }}
          >
            Create Date ตั้งแต่
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            style={{
              padding: "7px 10px",
              borderRadius: 9,
              border: "1px solid #dde3ea",
              fontSize: 13,
              color: "#334155",
              background: "#f8fafc",
              outline: "none",
            }}
          />
        </div>

        <div>
          <label
            style={{
              display: "block",
              fontSize: 11,
              color: "#94a3b8",
              marginBottom: 5,
              fontWeight: 600,
            }}
          >
            ถึงวันที่
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            style={{
              padding: "7px 10px",
              borderRadius: 9,
              border: "1px solid #dde3ea",
              fontSize: 13,
              color: "#334155",
              background: "#f8fafc",
              outline: "none",
            }}
          />
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            style={{
              padding: "8px 14px",
              border: "1px solid #dde3ea",
              borderRadius: 9,
              background: "white",
              color: "#64748b",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* Column Mode Pills + Individual Column Picker */}
      <div
        style={{
          paddingTop: 10,
          borderTop: "1px solid #f0f3f8",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          flexWrap: "wrap",
          gap: 8,
          position: "relative",
        }}
      >
        <span style={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 600 }}>
          คอลัมน์ที่แสดง:
        </span>

        <button
          type="button"
          onClick={() => onActiveGroupChange("populated")}
          style={{
            padding: "4px 12px",
            borderRadius: 20,
            border: "1px solid",
            borderColor: activeGroup === "populated" ? "#3d5a73" : "#e2e8f0",
            background: activeGroup === "populated" ? "#3d5a73" : "white",
            color: activeGroup === "populated" ? "white" : "#64748b",
            fontSize: 11.5,
            fontWeight: 600,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          เฉพาะที่มีข้อมูล ({populatedColumnKeys.size || 9})
        </button>

        <button
          type="button"
          onClick={() => onActiveGroupChange("all")}
          style={{
            padding: "4px 12px",
            borderRadius: 20,
            border: "1px solid",
            borderColor: activeGroup === "all" ? "#3d5a73" : "#e2e8f0",
            background: activeGroup === "all" ? "#3d5a73" : "white",
            color: activeGroup === "all" ? "white" : "#64748b",
            fontSize: 11.5,
            fontWeight: 600,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          ทั้งหมด (32)
        </button>

        <div style={{ position: "relative", flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setShowColumnMenu((s) => !s)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              background: showColumnMenu ? "#eef3f8" : "white",
              color: "#334155",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <RecordIcon.columns /> เลือกคอลัมน์ ({visibleColumnsCount}/32)
          </button>

          {showColumnMenu && (
            <>
              <div
                style={{ position: "fixed", inset: 0, zIndex: 25 }}
                onClick={() => setShowColumnMenu(false)}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: "calc(100% + 6px)",
                  width: 310,
                  maxWidth: "calc(100vw - 48px)",
                  maxHeight: 360,
                  overflowY: "auto",
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  boxShadow: "0 14px 36px rgba(15,23,42,.14)",
                  padding: 12,
                  zIndex: 30,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 8,
                    paddingBottom: 6,
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#334155" }}>
                    คอลัมน์จาก Excel (32)
                  </span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                        onSetHiddenCols(new Set());
                        onActiveGroupChange("all");
                      }}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#3d5a73",
                        fontSize: 11.5,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      แสดงทั้งหมด
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowColumnMenu(false)}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#94a3b8",
                        fontSize: 11.5,
                        cursor: "pointer",
                      }}
                    >
                      ปิด
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {PO_RECORD_COLUMNS.map((col) => {
                    const hasData = populatedColumnKeys.has(col.key);
                    const isVisible =
                      !hiddenCols.has(col.key) &&
                      (activeGroup === "all" ||
                        (activeGroup === "populated"
                          ? hasData
                          : col.group === activeGroup));
                    return (
                      <label
                        key={col.key}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "4px 6px",
                          borderRadius: 6,
                          cursor: "pointer",
                          fontSize: 12,
                          color: hasData ? "#1e293b" : "#94a3b8",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isVisible}
                          onChange={() => {
                            if (activeGroup !== "all") {
                              onActiveGroupChange("all");
                              const toHide = new Set<POColumnKey>();
                              for (const c of PO_RECORD_COLUMNS) {
                                const prevVisible =
                                  !hiddenCols.has(c.key) &&
                                  (activeGroup === "populated"
                                    ? populatedColumnKeys.has(c.key)
                                    : c.group === activeGroup);
                                if (!prevVisible) toHide.add(c.key);
                              }
                              if (isVisible) toHide.add(col.key);
                              else toHide.delete(col.key);
                              onSetHiddenCols(toHide);
                              return;
                            }
                            onToggleColumn(col.key);
                          }}
                        />
                        <span style={{ color: "#94a3b8", minWidth: 22 }}>
                          #{col.index + 1}
                        </span>
                        <span style={{ flex: 1 }}>{col.formLabel}</span>
                        {hasData && (
                          <span
                            style={{
                              fontSize: 10,
                              background: "#f0faf4",
                              color: "#2d7a5a",
                              padding: "0 6px",
                              borderRadius: 10,
                              fontWeight: 600,
                            }}
                          >
                            มีข้อมูล
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {PO_COLUMN_GROUPS.map((g) => {
          const count = PO_RECORD_COLUMNS.filter((c) => c.group === g.key).length;
          const active = activeGroup === g.key;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => onActiveGroupChange(g.key)}
              style={{
                padding: "4px 12px",
                borderRadius: 20,
                border: "1px solid",
                borderColor: active ? "#3d5a73" : "#e2e8f0",
                background: active ? "#eef3f8" : "white",
                color: active ? "#2a4a62" : "#64748b",
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {g.label} ({count})
            </button>
          );
        })}
      </div>
    </div>
  );
}
