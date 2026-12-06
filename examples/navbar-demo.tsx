"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Navbar } from "@/components/ui/Navbar";

export default function NavbarDemo() {
  const [page, setPage] = useState("product");
  return (
    <div className="w-full">
      <Navbar
        brand={
          <>
            <span aria-hidden className="h-5 w-5 rounded-6" style={{ background: "var(--face-inverse)", boxShadow: "var(--face-inverse-shadow)" }} />
            acme
          </>
        }
        links={[
          { key: "product", label: "product" },
          { key: "pricing", label: "pricing" },
          { key: "docs", label: "docs" },
          { key: "changelog", label: "changelog" },
        ]}
        active={page}
        onSelect={setPage}
        actions={<Button size="sm">sign in</Button>}
      />
    </div>
  );
}
