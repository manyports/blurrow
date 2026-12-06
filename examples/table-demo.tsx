"use client";

import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";

export default function TableDemo() {
  return (
    <div className="w-full">
      <Table
        title="recent orders"
        description="4 orders from the last week"
        columns={[
          { key: "customer", label: "customer" },
          {
            key: "status",
            label: "status",
            render: (v) => (
              <Badge variant={v === "paid" ? "default" : v === "refunded" ? "muted" : "accent"}>{String(v)}</Badge>
            ),
          },
          { key: "total", label: "total", align: "right" },
          { key: "date", label: "date", align: "right" },
        ]}
        rows={[
          { customer: "ada lovelace", status: "paid", total: "$184.00", date: "apr 9" },
          { customer: "grace hopper", status: "pending", total: "$92.50", date: "apr 8" },
          { customer: "alan turing", status: "paid", total: "$1,240.00", date: "apr 6" },
          { customer: "katherine johnson", status: "refunded", total: "$38.00", date: "apr 2" },
        ]}
      />
    </div>
  );
}
