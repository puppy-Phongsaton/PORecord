import * as XLSX from "xlsx";
import {
  PO_RECORD_COLUMNS,
  POColumnDef,
  POColumnKey,
  PORecordFields,
  PORecordItem,
  createEmptyPORecordFields,
} from "./types";

const pad2 = (n: number) => String(n).padStart(2, "0");

export function normalizeExcelDate(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";

  if (typeof value === "number" && Number.isFinite(value)) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${pad2(parsed.m)}-${pad2(parsed.d)}`;
    }
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getUTCFullYear()}-${pad2(value.getUTCMonth() + 1)}-${pad2(value.getUTCDate())}`;
  }

  const raw = String(value).trim();
  if (!raw) return "";

  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${pad2(Number(isoMatch[2]))}-${pad2(Number(isoMatch[3]))}`;
  }

  const slashMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const day = Number(slashMatch[2]);
    let year = Number(slashMatch[3]);
    if (year < 100) year += 2000;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${pad2(month)}-${pad2(day)}`;
    }
  }

  return raw;
}

function readCellText(cell: XLSX.CellObject | undefined, col: POColumnDef): string {
  if (!cell || cell.t === "z") return "";

  if (col.inputType === "date") {
    if (cell.t === "n" || cell.t === "d") {
      return normalizeExcelDate(cell.v);
    }
    return normalizeExcelDate(cell.w ?? cell.v);
  }

  if (cell.w !== undefined && cell.w !== null && String(cell.w).trim() !== "") {
    return String(cell.w).trim();
  }

  if (cell.v === undefined || cell.v === null) return "";
  return String(cell.v).trim();
}

export function isSubstantivePORow(fields: PORecordFields): boolean {
  return Boolean(
    fields.plant ||
      fields.po ||
      fields.item ||
      fields.material ||
      fields.shortText ||
      fields.vendor ||
      fields.purchaseRequisition
  );
}

export function resolveColumnMapping(headerRow: string[]): Array<POColumnDef | null> {
  const usedKeys = new Set<POColumnKey>();

  return headerRow.map((rawHeader, colIdx) => {
    const normalized = String(rawHeader ?? "").trim().toLowerCase();
    if (!normalized) return null;

    const direct = PO_RECORD_COLUMNS[colIdx];
    if (
      direct &&
      direct.excelHeader.toLowerCase() === normalized &&
      !usedKeys.has(direct.key)
    ) {
      usedKeys.add(direct.key);
      return direct;
    }

    const match = PO_RECORD_COLUMNS.find(
      (col) =>
        col.excelHeader.toLowerCase() === normalized && !usedKeys.has(col.key)
    );
    if (match) {
      usedKeys.add(match.key);
      return match;
    }

    return null;
  });
}

export interface ParsedWorkbookResult {
  records: PORecordItem[];
  skippedEmptyRows: number;
  detectedHeaders: string[];
}

export function parseWorkbookToRecords(
  wb: XLSX.WorkBook,
  idPrefix = "excel"
): ParsedWorkbookResult {
  const sheetName = wb.SheetNames[0];
  if (!sheetName) {
    return { records: [], skippedEmptyRows: 0, detectedHeaders: [] };
  }

  const ws = wb.Sheets[sheetName];
  const ref = ws["!ref"];
  if (!ref) {
    return { records: [], skippedEmptyRows: 0, detectedHeaders: [] };
  }

  const range = XLSX.utils.decode_range(ref);
  const headerRow: string[] = [];
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cell = ws[XLSX.utils.encode_cell({ r: range.s.r, c })] as
      | XLSX.CellObject
      | undefined;
    headerRow.push(cell?.v !== undefined ? String(cell.v).trim() : "");
  }

  const mappedCols = resolveColumnMapping(headerRow);
  const records: PORecordItem[] = [];
  let skippedEmptyRows = 0;

  for (let r = range.s.r + 1; r <= range.e.r; r++) {
    const fields = createEmptyPORecordFields();
    let hasAnyValue = false;

    for (let c = range.s.c; c <= range.e.c; c++) {
      const colDef = mappedCols[c - range.s.c];
      if (!colDef) continue;
      const cell = ws[XLSX.utils.encode_cell({ r, c })] as
        | XLSX.CellObject
        | undefined;
      const text = readCellText(cell, colDef);
      if (text !== "") {
        hasAnyValue = true;
        fields[colDef.key] = text;
      }
    }

    if (!hasAnyValue) {
      continue;
    }

    if (!isSubstantivePORow(fields)) {
      skippedEmptyRows += 1;
      continue;
    }

    records.push({
      id: `${idPrefix}-${r}-${fields.po || "row"}-${fields.item || "0"}`,
      ...fields,
    });
  }

  return {
    records,
    skippedEmptyRows,
    detectedHeaders: headerRow.filter(Boolean),
  };
}

export function buildWorkbookFromRecords(
  records: PORecordFields[],
  sheetName = "PO Record"
): XLSX.WorkBook {
  const headers = PO_RECORD_COLUMNS.map((col) => col.excelHeader);

  const rows = records.map((rec) =>
    PO_RECORD_COLUMNS.map((col) => {
      const raw = rec[col.key] ?? "";
      if (col.inputType === "number" && raw !== "") {
        const num = Number(raw.replace(/,/g, ""));
        if (Number.isFinite(num)) return num;
      }
      return raw;
    })
  );

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws["!cols"] = PO_RECORD_COLUMNS.map((col) => ({
    wch: Math.max(col.excelHeader.length + 3, Math.round(col.minWidth / 8)),
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  return wb;
}

function pickFieldValue(
  raw: Record<string, unknown>,
  candidates: string[]
): string {
  for (const key of candidates) {
    const val = raw[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "";
}

const API_FIELD_CANDIDATES: Record<POColumnKey, string[]> = {
  plant: ["plant", "Plant"],
  po: ["po", "PO", "poNo"],
  item: ["item", "Item"],
  category: ["category", "Category"],
  material: ["material", "Material"],
  shortText: ["shortText", "short_text", "Short text", "shorttext"],
  createDate: ["createDate", "create_date", "Create Date"],
  quantity: ["quantity", "qty", "Quantity"],
  unit: ["unit", "Unit", "orderUnit"],
  unit2: ["unit2", "baseUnit", "Unit2"],
  taxCode: ["taxCode", "tax_code", "Tax code"],
  netPrice: ["netPrice", "net_price", "Net price"],
  currency: ["currency", "Currency"],
  poPriceUnit: ["poPriceUnit", "po_price_unit", "Po price unit"],
  priceUnit: ["priceUnit", "price_unit", "Price unit"],
  deliveryDate: ["deliveryDate", "delivery_date", "Delivery Date"],
  deliveryQuantity: ["deliveryQuantity", "delivery_quantity", "Delivery Quantity"],
  deliveryCompleted: ["deliveryCompleted", "delivery_completed", "Delivery Completed"],
  purchaseGroup: ["purchaseGroup", "purchase_group", "Purchase Group"],
  purchaseOrg: ["purchaseOrg", "purchase_org", "Purchase Org."],
  poType: ["poType", "po_type", "PO Type"],
  supplyingIssuing: ["supplyingIssuing", "supplying_issuing", "Supplying (Issuing)"],
  vendor: ["vendor", "Vendor"],
  createPerson: ["createPerson", "create_person", "Create Person"],
  deleteFlag: ["deleteFlag", "delete_flag", "Delete Flag"],
  refuse: ["refuse", "Refuse"],
  purchaseRequisition: ["purchaseRequisition", "purchase_requisition", "Purchase Requisition"],
  location: ["location", "Location"],
  deliveryCompleted2: ["deliveryCompleted2", "Delivery Completed 2"],
  status: ["status", "Status", "statusReceivingName", "isStatus"],
  reschedulingDate: ["reschedulingDate", "rescheduling_date", "Rescheduling Date"],
  cancelProcess: ["cancelProcess", "cancel_process", "Cancel Process"],
};

export function mapPoCheckRowToRecord(
  raw: Record<string, unknown>,
  rowIndex: number
): PORecordItem {
  const fields = createEmptyPORecordFields();

  for (const col of PO_RECORD_COLUMNS) {
    const val = pickFieldValue(raw, API_FIELD_CANDIDATES[col.key]);
    fields[col.key] =
      col.inputType === "date" && val ? normalizeExcelDate(val) : val;
  }

  const apiIndex = pickFieldValue(raw, ["index"]);
  const isStatus = pickFieldValue(raw, ["isStatus"]);
  const statusReceivingName = pickFieldValue(raw, ["statusReceivingName"]);
  const statusReceivingCode = pickFieldValue(raw, ["statusReceivingCode"]);

  return {
    id: `pocheck-${rowIndex}-${apiIndex || fields.po || "row"}`,
    ...fields,
    apiIndex: apiIndex || undefined,
    isStatus: isStatus || undefined,
    statusReceivingName: statusReceivingName || undefined,
    statusReceivingCode: statusReceivingCode || undefined,
  };
}

export function mapPoCheckResponseToRecords(data: unknown): PORecordItem[] {
  if (!Array.isArray(data)) return [];
  return data
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item, idx) => mapPoCheckRowToRecord(item, idx));
}
