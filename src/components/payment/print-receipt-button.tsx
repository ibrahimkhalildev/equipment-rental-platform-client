"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintReceiptButton() {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => window.print()}
      className="rounded-xl"
    >
      <Printer className="size-4" />
      Print Receipt
    </Button>
  );
}
