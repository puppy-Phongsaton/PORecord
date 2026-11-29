export type POColumnGroup =
  | "document"
  | "material"
  | "quantity"
  | "dates"
  | "org"
  | "status";

export type ColumnFilterMode = "populated" | "all" | POColumnGroup;

export type RecordModalMode = "create" | "edit" | "view";

export type NoticeState = {
  type: "success" | "error" | "info";
  text: string;
};

export interface PORecordFields {
  plant: string;
  po: string;
  item: string;
  category: string;
  material: string;
  shortText: string;
  createDate: string;
  quantity: string;
  unit: string;
  unit2: string;
  taxCode: string;
  netPrice: string;
  currency: string;
  poPriceUnit: string;
  priceUnit: string;
  deliveryDate: string;
  deliveryQuantity: string;
  deliveryCompleted: string;
  purchaseGroup: string;
  purchaseOrg: string;
  poType: string;
  supplyingIssuing: string;
  vendor: string;
  createPerson: string;
  deleteFlag: string;
  refuse: string;
  purchaseRequisition: string;
  location: string;
  deliveryCompleted2: string;
  status: string;
  reschedulingDate: string;
  cancelProcess: string;
}

export interface PORecordItem extends PORecordFields {
  id: string;
  apiIndex?: string;
  isStatus?: string;
  statusReceivingName?: string;
  statusReceivingCode?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type POColumnKey = keyof PORecordFields;

export interface POColumnDef {
  index: number;
  key: POColumnKey;
  excelHeader: string;
  formLabel: string;
  group: POColumnGroup;
  inputType: "text" | "number" | "date";
  align?: "left" | "right";
  mono?: boolean;
  minWidth: number;
  placeholder?: string;
}

export const PO_COLUMN_GROUPS: Array<{
  key: POColumnGroup;
  label: string;
}> = [
  { key: "document", label: "เอกสารและข้อมูลหลัก" },
  { key: "material", label: "รหัสสินค้าและรายละเอียด" },
  { key: "quantity", label: "จำนวน ราคา และหน่วย" },
  { key: "dates", label: "วันที่" },
  { key: "org", label: "จัดซื้อและผู้ขาย" },
  { key: "status", label: "สถานะและเงื่อนไข" },
];

/**
 * Exact 32 columns in exact order from `app/data/PO Create 20250605.XLSX`.
 */
export const PO_RECORD_COLUMNS: POColumnDef[] = [
  { index: 0, key: "plant", excelHeader: "Plant", formLabel: "Plant", group: "document", inputType: "text", minWidth: 82, placeholder: "เช่น 9771" },
  { index: 1, key: "po", excelHeader: "PO", formLabel: "PO", group: "document", inputType: "text", mono: true, minWidth: 122, placeholder: "เช่น 4501354648" },
  { index: 2, key: "item", excelHeader: "Item", formLabel: "Item", group: "document", inputType: "text", minWidth: 74, placeholder: "เช่น 10" },
  { index: 3, key: "category", excelHeader: "Category", formLabel: "Category", group: "document", inputType: "text", minWidth: 120, placeholder: "เช่น Standard" },
  { index: 4, key: "material", excelHeader: "Material", formLabel: "Material", group: "material", inputType: "text", mono: true, minWidth: 142, placeholder: "เช่น 1816601011N" },
  { index: 5, key: "shortText", excelHeader: "Short text", formLabel: "Short text", group: "material", inputType: "text", minWidth: 240, placeholder: "รายละเอียดสินค้า" },
  { index: 6, key: "createDate", excelHeader: "Create Date", formLabel: "Create Date", group: "dates", inputType: "date", minWidth: 120 },
  { index: 7, key: "quantity", excelHeader: "Quantity", formLabel: "Quantity", group: "quantity", inputType: "number", align: "right", minWidth: 102, placeholder: "เช่น 2.142" },
  { index: 8, key: "unit", excelHeader: "Unit", formLabel: "Unit (คอลัมน์ 9)", group: "quantity", inputType: "text", minWidth: 78, placeholder: "เช่น KG" },
  { index: 9, key: "unit2", excelHeader: "Unit", formLabel: "Unit (คอลัมน์ 10)", group: "quantity", inputType: "text", minWidth: 78, placeholder: "เช่น KG" },
  { index: 10, key: "taxCode", excelHeader: "Tax code", formLabel: "Tax code", group: "quantity", inputType: "text", minWidth: 94, placeholder: "เช่น V7" },
  { index: 11, key: "netPrice", excelHeader: "Net price", formLabel: "Net price", group: "quantity", inputType: "number", align: "right", minWidth: 104, placeholder: "เช่น 66.00" },
  { index: 12, key: "currency", excelHeader: "Currency", formLabel: "Currency", group: "quantity", inputType: "text", minWidth: 94, placeholder: "เช่น THB" },
  { index: 13, key: "poPriceUnit", excelHeader: "Po price unit", formLabel: "Po price unit", group: "quantity", inputType: "number", align: "right", minWidth: 116, placeholder: "เช่น 1" },
  { index: 14, key: "priceUnit", excelHeader: "Price unit", formLabel: "Price unit", group: "quantity", inputType: "text", minWidth: 96, placeholder: "เช่น KG" },
  { index: 15, key: "deliveryDate", excelHeader: "Delivery Date", formLabel: "Delivery Date", group: "dates", inputType: "date", minWidth: 126 },
  { index: 16, key: "deliveryQuantity", excelHeader: "Delivery Quantity", formLabel: "Delivery Quantity", group: "quantity", inputType: "number", align: "right", minWidth: 142, placeholder: "เช่น 0.000" },
  { index: 17, key: "deliveryCompleted", excelHeader: "Delivery Completed", formLabel: "Delivery Completed (คอลัมน์ 18)", group: "status", inputType: "text", minWidth: 158, placeholder: "เช่น X" },
  { index: 18, key: "purchaseGroup", excelHeader: "Purchase Group", formLabel: "Purchase Group", group: "org", inputType: "text", minWidth: 130, placeholder: "เช่น 557" },
  { index: 19, key: "purchaseOrg", excelHeader: "Purchase Org.", formLabel: "Purchase Org.", group: "org", inputType: "text", minWidth: 124, placeholder: "เช่น 9770" },
  { index: 20, key: "poType", excelHeader: "PO Type", formLabel: "PO Type", group: "document", inputType: "text", minWidth: 94, placeholder: "เช่น ZT02" },
  { index: 21, key: "supplyingIssuing", excelHeader: "Supplying (Issuing)", formLabel: "Supplying (Issuing)", group: "org", inputType: "text", minWidth: 156 },
  { index: 22, key: "vendor", excelHeader: "Vendor", formLabel: "Vendor", group: "org", inputType: "text", mono: true, minWidth: 124, placeholder: "เช่น B000061588" },
  { index: 23, key: "createPerson", excelHeader: "Create Person", formLabel: "Create Person", group: "document", inputType: "text", minWidth: 132, placeholder: "เช่น BGD9770JOB" },
  { index: 24, key: "deleteFlag", excelHeader: "Delete Flag", formLabel: "Delete Flag", group: "status", inputType: "text", minWidth: 106 },
  { index: 25, key: "refuse", excelHeader: "Refuse", formLabel: "Refuse", group: "status", inputType: "text", minWidth: 88 },
  { index: 26, key: "purchaseRequisition", excelHeader: "Purchase Requisition", formLabel: "Purchase Requisition", group: "document", inputType: "text", mono: true, minWidth: 162, placeholder: "เช่น 0104353291" },
  { index: 27, key: "location", excelHeader: "Location", formLabel: "Location", group: "org", inputType: "text", minWidth: 98 },
  { index: 28, key: "deliveryCompleted2", excelHeader: "Delivery Completed", formLabel: "Delivery Completed (คอลัมน์ 29)", group: "status", inputType: "text", minWidth: 158 },
  { index: 29, key: "status", excelHeader: "Status", formLabel: "Status", group: "status", inputType: "text", minWidth: 130, placeholder: "เช่น B" },
  { index: 30, key: "reschedulingDate", excelHeader: "Rescheduling Date", formLabel: "Rescheduling Date", group: "dates", inputType: "date", minWidth: 148 },
  { index: 31, key: "cancelProcess", excelHeader: "Cancel Process", formLabel: "Cancel Process", group: "status", inputType: "text", minWidth: 128 },
];

export const CORE_VISIBLE_KEYS: ReadonlySet<POColumnKey> = new Set([
  "plant",
  "po",
  "item",
  "category",
  "material",
  "createDate",
  "poType",
  "status",
  "reschedulingDate",
]);

export function createEmptyPORecordFields(defaultCreateDate = ""): PORecordFields {
  return {
    plant: "",
    po: "",
    item: "",
    category: "",
    material: "",
    shortText: "",
    createDate: defaultCreateDate,
    quantity: "",
    unit: "",
    unit2: "",
    taxCode: "",
    netPrice: "",
    currency: "",
    poPriceUnit: "",
    priceUnit: "",
    deliveryDate: "",
    deliveryQuantity: "",
    deliveryCompleted: "",
    purchaseGroup: "",
    purchaseOrg: "",
    poType: "",
    supplyingIssuing: "",
    vendor: "",
    createPerson: "",
    deleteFlag: "",
    refuse: "",
    purchaseRequisition: "",
    location: "",
    deliveryCompleted2: "",
    status: "",
    reschedulingDate: "",
    cancelProcess: "",
  };
}

export const SAMPLE_EXCEL_RECORD: PORecordFields = {
  plant: "9771",
  po: "4501354648",
  item: "10",
  category: "Standard",
  material: "1816601011N",
  shortText: "PACKING BAGS/7.5X10X0.07_PPA_10DD",
  createDate: "2025-06-05",
  quantity: "2.142",
  unit: "KG",
  unit2: "KG",
  taxCode: "V7",
  netPrice: "66.00",
  currency: "",
  poPriceUnit: "1",
  priceUnit: "KG",
  deliveryDate: "2025-06-12",
  deliveryQuantity: "0.000",
  deliveryCompleted: "",
  purchaseGroup: "557",
  purchaseOrg: "9770",
  poType: "ZT02",
  supplyingIssuing: "",
  vendor: "B000061588",
  createPerson: "BGD9770JOB",
  deleteFlag: "",
  refuse: "",
  purchaseRequisition: "0104353291",
  location: "",
  deliveryCompleted2: "",
  status: "B",
  reschedulingDate: "",
  cancelProcess: "",
};
