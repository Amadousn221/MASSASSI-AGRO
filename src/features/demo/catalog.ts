export const categories = ["Tous", "Légumes", "Fruits", "Épicerie"] as const;

export type Category = (typeof categories)[number];

export type Product = {
  sku: string;
  name: string;
  category: Exclude<Category, "Tous">;
  unit: string;
  illustration: "onion" | "potato" | "tomato" | "orange" | "mango" | "rice";
};

export const products: readonly Product[] = [
  {
    sku: "DEMO-01",
    name: "Oignon",
    category: "Légumes",
    unit: "Sac",
    illustration: "onion",
  },
  {
    sku: "DEMO-02",
    name: "Pomme de terre",
    category: "Légumes",
    unit: "Sac",
    illustration: "potato",
  },
  {
    sku: "DEMO-03",
    name: "Tomate",
    category: "Légumes",
    unit: "Caisse",
    illustration: "tomato",
  },
  {
    sku: "DEMO-04",
    name: "Orange",
    category: "Fruits",
    unit: "Carton",
    illustration: "orange",
  },
  {
    sku: "DEMO-05",
    name: "Mangue",
    category: "Fruits",
    unit: "Caisse",
    illustration: "mango",
  },
  {
    sku: "DEMO-06",
    name: "Riz",
    category: "Épicerie",
    unit: "Sac",
    illustration: "rice",
  },
];

export function filterProducts(query: string, category: Category) {
  const needle = query.trim().toLocaleLowerCase("fr");
  return products.filter(
    (product) =>
      (category === "Tous" || product.category === category) &&
      (product.name.toLocaleLowerCase("fr").includes(needle) ||
        product.sku.toLocaleLowerCase("fr").includes(needle)),
  );
}

export type Selection = Readonly<Record<string, number>>;

export function changeQuantity(
  selection: Selection,
  sku: string,
  delta: number,
): Selection {
  if (
    !products.some((product) => product.sku === sku) ||
    !Number.isSafeInteger(delta)
  ) {
    return selection;
  }
  const next = { ...selection };
  const quantity = Math.max(0, Math.min(999, (next[sku] ?? 0) + delta));
  if (quantity === 0) {
    delete next[sku];
  } else {
    next[sku] = quantity;
  }
  return next;
}

export function selectionCount(selection: Selection) {
  return Object.values(selection).reduce(
    (total, quantity) => total + quantity,
    0,
  );
}
