"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { changeQuantity, type Selection } from "./catalog";

type SelectionContextValue = {
  selection: Selection;
  change: (sku: string, delta: number) => void;
  clear: () => void;
};

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Selection>({});
  const change = (sku: string, delta: number) => {
    setSelection((previous) => changeQuantity(previous, sku, delta));
  };

  return (
    <SelectionContext.Provider
      value={{ selection, change, clear: () => setSelection({}) }}
    >
      {children}
    </SelectionContext.Provider>
  );
}

export function useSelection() {
  const context = useContext(SelectionContext);
  if (!context) throw new Error("SelectionProvider is required");
  return context;
}
