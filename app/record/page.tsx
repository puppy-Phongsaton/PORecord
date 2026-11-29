"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Icon } from "../components/dashboard/icons";
import { LoadingSpinner } from "../components/dashboard/loading-spinner";
import { Sidebar } from "../components/dashboard/sidebar";
import { DetailModal } from "../components/record/detail-modal";
import {
  buildWorkbookFromRecords,
  mapPoCheckResponseToRecords,
  parseWorkbookToRecords,
} from "../components/record/excel-utils";
import { ImportModal } from "../components/record/import-modal";
import { KpiCards } from "../components/record/kpi-cards";
import { RecordTable } from "../components/record/record-table";
import { SearchBar } from "../components/record/search-bar";
import { TopBar } from "../components/record/top-bar";
import {
  CORE_VISIBLE_KEYS,
  ColumnFilterMode,
  NoticeState,
  PO_RECORD_COLUMNS,
  POColumnKey,
  PORecordFields,
  PORecordItem,
  RecordModalMode,
} from "../components/record/types";

export default function RecordPage() {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [rawData, setRawData] = useState<PORecordItem[]>([]);
  const [dataSource, setDataSource] = useState<"api" | "imported">("api");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(true);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  // Sync dates with /api/PoCheck
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [applied, setApplied] = useState({ dateFrom: today, dateTo: today });

  // Client filters
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [plantFilter, setPlantFilter] = useState("");
  const [poTypeFilter, setPoTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [rescheduleFilter, setRescheduleFilter] = useState("");
  const [createDateFrom, setCreateDateFrom] = useState("");
  const [createDateTo, setCreateDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [filterEpoch, setFilterEpoch] = useState(0);

  // Column visibility
  const [activeGroup, setActiveGroup] = useState<ColumnFilterMode>("populated");
  const [hiddenCols, setHiddenCols] = useState<Set<POColumnKey>>(() => new Set());

  // Modals
  const [modalState, setModalState] = useState<{
    mode: RecordModalMode;
    record: PORecordItem | null;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    fileName: string;
    records: PORecordItem[];
    skippedEmptyRows: number;
  } | null>(null);

  const resetScrollAndPage = () => {
    setPage(1);
    setFilterEpoch((e) => e + 1);
  };

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const params = new URLSearchParams();
        if (applied.dateFrom) params.append("startDate", applied.dateFrom);
        if (applied.dateTo) params.append("endDate", applied.dateTo);
        const res = await fetch(`/api/PoCheck?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "ไม่สามารถดึงข้อมูลจาก /api/PoCheck ได้");
        }
        if (!active) return;
        setRawData(mapPoCheckResponseToRecords(data));
        setDataSource("api");
      } catch (error) {
        if (!active) return;
        setRawData([]);
        setNotice({
          type: "error",
          text:
            error instanceof Error
              ? error.message
              : "เกิดข้อผิดพลาดในการเชื่อมต่อ /api/PoCheck",
        });
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchData();
    return () => {
      active = false;
    };
  }, [applied]);

  // Distinct dropdown options
  const plantOptions = useMemo(
    () => Array.from(new Set(rawData.map((r) => r.plant).filter(Boolean))).sort(),
    [rawData]
  );
  const poTypeOptions = useMemo(
    () => Array.from(new Set(rawData.map((r) => r.poType).filter(Boolean))).sort(),
    [rawData]
  );
  const categoryOptions = useMemo(
    () => Array.from(new Set(rawData.map((r) => r.category).filter(Boolean))).sort(),
    [rawData]
  );
  const statusOptions = useMemo(
    () => Array.from(new Set(rawData.map((r) => r.status).filter(Boolean))).sort(),
    [rawData]
  );
  const rescheduleOptions = useMemo(
    () =>
      Array.from(
        new Set(rawData.map((r) => r.reschedulingDate).filter(Boolean))
      ).sort(),
    [rawData]
  );

  // Filtered rows
  const filteredRecords = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return rawData.filter((r) => {
      if (plantFilter && r.plant !== plantFilter) return false;
      if (poTypeFilter && r.poType !== poTypeFilter) return false;
      if (categoryFilter && r.category !== categoryFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (rescheduleFilter && r.reschedulingDate !== rescheduleFilter) return false;
      if (createDateFrom && (!r.createDate || r.createDate < createDateFrom)) return false;
      if (createDateTo && (!r.createDate || r.createDate > createDateTo)) return false;

      if (!q) return true;
      return (
        PO_RECORD_COLUMNS.some((col) =>
          (r[col.key] ?? "").toLowerCase().includes(q)
        ) ||
        (r.apiIndex ?? "").toLowerCase().includes(q) ||
        (r.statusReceivingCode ?? "").toLowerCase().includes(q)
      );
    });
  }, [
    rawData,
    deferredSearch,
    plantFilter,
    poTypeFilter,
    categoryFilter,
    statusFilter,
    rescheduleFilter,
    createDateFrom,
    createDateTo,
  ]);

  const populatedColumnKeys = useMemo(() => {
    const set = new Set<POColumnKey>();
    for (const col of PO_RECORD_COLUMNS) {
      if (rawData.some((r) => Boolean((r[col.key] ?? "").trim()))) {
        set.add(col.key);
      }
    }
    return set;
  }, [rawData]);

  const visibleColumns = useMemo(() => {
    return PO_RECORD_COLUMNS.filter((col) => {
      if (hiddenCols.has(col.key)) return false;
      if (activeGroup === "populated") {
        if (populatedColumnKeys.size === 0) {
          return CORE_VISIBLE_KEYS.has(col.key);
        }
        return populatedColumnKeys.has(col.key);
      }
      if (activeGroup !== "all" && col.group !== activeGroup) return false;
      return true;
    });
  }, [activeGroup, hiddenCols, populatedColumnKeys]);

  const summary = useMemo(() => {
    const uniquePOs = new Set(filteredRecords.map((r) => r.po).filter(Boolean)).size;
    const uniqueMaterials = new Set(
      filteredRecords.map((r) => r.material).filter(Boolean)
    ).size;
    const uniquePlants = new Set(
      filteredRecords.map((r) => r.plant).filter(Boolean)
    ).size;
    return { uniquePOs, uniqueMaterials, uniquePlants };
  }, [filteredRecords]);

  const handleSaveRecord = async (
    fields: PORecordFields,
    existingId?: string
  ) => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      if (existingId) {
        setRawData((prev) =>
          prev.map((item) =>
            item.id === existingId
              ? { ...item, ...fields, updatedAt: now }
              : item
          )
        );
        setNotice({
          type: "success",
          text: `อัปเดตรายการ PO ${fields.po || "-"} เรียบร้อยแล้ว`,
        });
      } else {
        const created: PORecordItem = {
          id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...fields,
          createdAt: now,
          updatedAt: now,
        };
        setRawData((prev) => [created, ...prev]);
        resetScrollAndPage();
        setNotice({
          type: "success",
          text: `เพิ่มรายการ PO ${fields.po || "-"} เรียบร้อยแล้ว`,
        });
      }
      setModalState(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = (row: PORecordItem) => {
    const confirmed = window.confirm(
      `ต้องการลบรายการ PO ${row.po || "-"} (Item ${row.item || "-"}) ใช่หรือไม่?`
    );
    if (!confirmed) return;

    setRawData((prev) => prev.filter((item) => item.id !== row.id));
    setNotice({
      type: "success",
      text: `ลบรายการ PO ${row.po || "-"} เรียบร้อยแล้ว`,
    });
  };

  const handleSelectExcelFile = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const parsed = parseWorkbookToRecords(wb, "import");
      if (parsed.records.length === 0) {
        setNotice({
          type: "error",
          text: `ไม่พบแถวข้อมูล PO ที่ใช้งานได้ในไฟล์ "${file.name}"`,
        });
        return;
      }
      setPendingImport({
        fileName: file.name,
        records: parsed.records,
        skippedEmptyRows: parsed.skippedEmptyRows,
      });
    } catch {
      setNotice({
        type: "error",
        text: `ไม่สามารถอ่านไฟล์ "${file.name}" ได้ กรุณาตรวจสอบว่าเป็นไฟล์ .xlsx หรือ .xls ที่ถูกต้อง`,
      });
    }
  };

  const handleConfirmImport = (mode: "append" | "replace") => {
    if (!pendingImport) return;
    const imported = pendingImport.records.map((r, idx) => ({
      ...r,
      id: `import-${Date.now()}-${idx}-${r.po || "row"}`,
    }));
    setRawData((prev) =>
      mode === "replace" ? imported : [...imported, ...prev]
    );
    setDataSource("imported");
    resetScrollAndPage();
    setNotice({
      type: "success",
      text: `นำเข้า ${imported.length} รายการจากไฟล์ "${pendingImport.fileName}" เรียบร้อยแล้ว`,
    });
    setPendingImport(null);
  };

  const handleExportExcel = () => {
    const wb = buildWorkbookFromRecords(filteredRecords, "Sheet1");
    XLSX.writeFile(
      wb,
      `PO-Record-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const toggleColumn = (key: POColumnKey) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const hasFilters = Boolean(
    search ||
      plantFilter ||
      poTypeFilter ||
      categoryFilter ||
      statusFilter ||
      rescheduleFilter ||
      createDateFrom ||
      createDateTo
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');
        *,*::before,*::after{font-family:'Sarabun',sans-serif;box-sizing:border-box;}
        html,body{height:100%;margin:0;padding:0;}
        @keyframes spin{to{transform:rotate(360deg)}}
        ::-webkit-scrollbar{width:6px;height:6px}
        ::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:10px}
        ::-webkit-scrollbar-track{background:transparent}
        input[type=date]::-webkit-calendar-picker-indicator{opacity:.45;cursor:pointer}
        button:hover{filter:brightness(.97)}
        .po-record-row:hover td{background:#f1f6fb !important;}
      `}</style>

      <div
        style={{
          display: "flex",
          height: "100vh",
          width: "100%",
          overflow: "hidden",
          background: "#f0f3f8",
        }}
      >
        <Sidebar open={open} />

        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <TopBar
            onToggleOpen={() => setOpen((o) => !o)}
            totalRecords={rawData.length}
            dataSource={dataSource}
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            loading={loading}
            saving={saving}
            canExport={filteredRecords.length > 0}
            onSync={() => {
              setLoading(true);
              resetScrollAndPage();
              setApplied({ dateFrom, dateTo });
            }}
            onFileSelected={handleSelectExcelFile}
            onExport={handleExportExcel}
            onAddNew={() => setModalState({ mode: "create", record: null })}
          />

          <main
            style={{
              flex: 1,
              minWidth: 0,
              overflow: "auto",
              overflowX: "hidden",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {notice && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 600,
                  background:
                    notice.type === "error"
                      ? "#fff1f2"
                      : notice.type === "success"
                      ? "#f0faf4"
                      : "#eef5fb",
                  color:
                    notice.type === "error"
                      ? "#be123c"
                      : notice.type === "success"
                      ? "#2d7a5a"
                      : "#2a4a62",
                  border: `1px solid ${
                    notice.type === "error"
                      ? "#fecdd3"
                      : notice.type === "success"
                      ? "#bbf7d0"
                      : "#cde1f2"
                  }`,
                }}
              >
                <span>{notice.text}</span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: "inherit",
                    display: "flex",
                  }}
                >
                  <Icon.close />
                </button>
              </div>
            )}

            <KpiCards
              filteredCount={filteredRecords.length}
              totalCount={rawData.length}
              uniquePOs={summary.uniquePOs}
              uniqueMaterials={summary.uniqueMaterials}
              uniquePlants={summary.uniquePlants}
            />

            <SearchBar
              search={search}
              onSearchChange={(v) => {
                setSearch(v);
                resetScrollAndPage();
              }}
              plantFilter={plantFilter}
              onPlantChange={(v) => {
                setPlantFilter(v);
                resetScrollAndPage();
              }}
              plantOptions={plantOptions}
              poTypeFilter={poTypeFilter}
              onPoTypeChange={(v) => {
                setPoTypeFilter(v);
                resetScrollAndPage();
              }}
              poTypeOptions={poTypeOptions}
              categoryFilter={categoryFilter}
              onCategoryChange={(v) => {
                setCategoryFilter(v);
                resetScrollAndPage();
              }}
              categoryOptions={categoryOptions}
              statusFilter={statusFilter}
              onStatusChange={(v) => {
                setStatusFilter(v);
                resetScrollAndPage();
              }}
              statusOptions={statusOptions}
              rescheduleFilter={rescheduleFilter}
              onRescheduleChange={(v) => {
                setRescheduleFilter(v);
                resetScrollAndPage();
              }}
              rescheduleOptions={rescheduleOptions}
              dateFrom={createDateFrom}
              onDateFromChange={(v) => {
                setCreateDateFrom(v);
                resetScrollAndPage();
              }}
              dateTo={createDateTo}
              onDateToChange={(v) => {
                setCreateDateTo(v);
                resetScrollAndPage();
              }}
              hasFilters={hasFilters}
              onClearFilters={() => {
                setSearch("");
                setPlantFilter("");
                setPoTypeFilter("");
                setCategoryFilter("");
                setStatusFilter("");
                setRescheduleFilter("");
                setCreateDateFrom("");
                setCreateDateTo("");
                resetScrollAndPage();
              }}
              activeGroup={activeGroup}
              onActiveGroupChange={setActiveGroup}
              populatedColumnKeys={populatedColumnKeys}
              hiddenCols={hiddenCols}
              visibleColumnsCount={visibleColumns.length}
              onToggleColumn={toggleColumn}
              onSetHiddenCols={setHiddenCols}
            />

            <RecordTable
              records={filteredRecords}
              columns={visibleColumns}
              loading={loading}
              page={page}
              filterEpoch={filterEpoch}
              onPageChange={setPage}
              onView={(row) => setModalState({ mode: "view", record: row })}
              onEdit={(row) => setModalState({ mode: "edit", record: row })}
              onDuplicate={(row) =>
                setModalState({ mode: "create", record: { ...row, id: "" } })
              }
              onDelete={handleDeleteRecord}
            />
          </main>
        </div>
      </div>

      {loading && rawData.length === 0 && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(240,243,248,.82)",
            backdropFilter: "blur(2px)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 10,
            color: "#334155",
          }}
        >
          <LoadingSpinner size={30} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>
            กำลังโหลดข้อมูลหน้า Record...
          </span>
        </div>
      )}

      {modalState && (
        <DetailModal
          mode={modalState.mode}
          initialRecord={modalState.record}
          saving={saving}
          onClose={() => setModalState(null)}
          onSave={handleSaveRecord}
          onSwitchToEdit={() =>
            setModalState((prev) =>
              prev ? { ...prev, mode: "edit" } : null
            )
          }
        />
      )}

      {pendingImport && (
        <ImportModal
          fileName={pendingImport.fileName}
          recordCount={pendingImport.records.length}
          skippedEmptyRows={pendingImport.skippedEmptyRows}
          saving={saving}
          onCancel={() => setPendingImport(null)}
          onConfirm={handleConfirmImport}
        />
      )}
    </>
  );
}
