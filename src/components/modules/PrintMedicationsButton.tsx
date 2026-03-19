"use client";

import { Button } from "@/components/ui/Button";

export function PrintMedicationsButton() {
  return (
    <Button type="button" variant="outline" size="sm" className="print-hidden" onClick={() => window.print()}>
      🖨 Print my medication list
    </Button>
  );
}
