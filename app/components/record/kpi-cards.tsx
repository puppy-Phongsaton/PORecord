"use client";

type KpiCardsProps = {
  filteredCount: number;
  totalCount: number;
  uniquePOs: number;
  uniqueMaterials: number;
  uniquePlants: number;
};

export function KpiCards({
  filteredCount,
  totalCount,
  uniquePOs,
  uniqueMaterials,
  uniquePlants,
}: KpiCardsProps) {
  const cards = [
    {
      label: "รายการ Record ที่แสดง",
      val: filteredCount.toLocaleString("en-US"),
      sub: `จากทั้งหมด ${totalCount.toLocaleString("en-US")} รายการ`,
      bar: "#5491b5",
    },
    {
      label: "จำนวนเลขที่ PO",
      val: uniquePOs.toLocaleString("en-US"),
      sub: "PO ที่ไม่ซ้ำกัน",
      bar: "#72b49a",
    },
    {
      label: "จำนวน Material",
      val: uniqueMaterials.toLocaleString("en-US"),
      sub: "รหัสสินค้าที่พบ",
      bar: "#7bafd4",
    },
    {
      label: "จำนวน Plant",
      val: uniquePlants.toLocaleString("en-US"),
      sub: "Plant ในข้อมูลปัจจุบัน",
      bar: "#8b5cf6",
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 14,
      }}
    >
      {cards.map((card) => (
        <div
          key={card.label}
          style={{
            background: "white",
            borderRadius: 16,
            border: "1px solid #e8ecf2",
            boxShadow: "0 1px 4px rgba(0,0,0,.04)",
            padding: "18px 20px",
          }}
        >
          <p
            style={{
              fontSize: 11,
              color: "#94a3b8",
              margin: "0 0 8px",
              fontWeight: 600,
              letterSpacing: "0.04em",
            }}
          >
            {card.label}
          </p>
          <p
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#1e293b",
              margin: "0 0 4px",
              lineHeight: 1.05,
            }}
          >
            {card.val}
          </p>
          <p style={{ fontSize: 11.5, color: "#94a3b8", margin: "0 0 12px" }}>
            {card.sub}
          </p>
          <div
            style={{
              height: 4,
              background: "#eef2f7",
              borderRadius: 99,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: "100%",
                background: card.bar,
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
