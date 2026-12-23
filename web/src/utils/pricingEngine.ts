export interface PriceListDef {
  id: string;
  name: string;
  description?: string;
  discount_pct: number;
  markup_pct?: number;
  min_qty: number;
  is_default: boolean;
  active: boolean;
}

export const DEFAULT_PRICE_LISTS: PriceListDef[] = [
  {
    id: 'public',
    name: 'Público General',
    description: 'Precio estándar de lista',
    discount_pct: 0,
    markup_pct: 0,
    min_qty: 1,
    is_default: true,
    active: true,
  },
  {
    id: 'workshop',
    name: 'Taller / Técnico',
    description: 'Tarifa preferencial para talleres aliados',
    discount_pct: 10,
    markup_pct: 0,
    min_qty: 1,
    is_default: false,
    active: true,
  },
  {
    id: 'wholesale',
    name: 'Mayorista (x6+)',
    description: 'Aplica automáticamente desde 6 unidades o seleccionando tarifa mayorista',
    discount_pct: 18,
    markup_pct: 0,
    min_qty: 6,
    is_default: false,
    active: true,
  },
];

function calcForList(
  basePrice: number,
  plist: PriceListDef,
  productOverrides?: Record<string, number> | null
): number {
  if (productOverrides && typeof productOverrides[plist.id] === 'number' && productOverrides[plist.id] > 0) {
    return Math.round(productOverrides[plist.id] * 100) / 100;
  }
  let price = Math.max(0, Number(basePrice || 0));
  const markup = Number(plist.markup_pct || 0);
  const discount = Number(plist.discount_pct || 0);
  if (markup > 0) price = price * (1 + markup / 100);
  if (discount > 0) price = price * (1 - discount / 100);
  return Math.round(Math.max(0, price) * 100) / 100;
}

export interface ResolvedUnitPrice {
  unitPrice: number;
  appliedListId: string;
  appliedListName: string;
  isVolumeTier: boolean;
}

export function resolveUnitPrice(
  basePrice: number,
  priceLists?: PriceListDef[] | null,
  selectedListId?: string | null,
  qty = 1,
  productOverrides?: Record<string, number> | null
): ResolvedUnitPrice {
  const activeLists = (priceLists && priceLists.length > 0 ? priceLists : DEFAULT_PRICE_LISTS).filter(
    (l) => l.active !== false
  );
  if (activeLists.length === 0) {
    return {
      unitPrice: Math.round(Math.max(0, Number(basePrice || 0)) * 100) / 100,
      appliedListId: 'public',
      appliedListName: 'Público General',
      isVolumeTier: false,
    };
  }

  const chosen =
    activeLists.find((l) => l.id === selectedListId) ||
    activeLists.find((l) => l.is_default) ||
    activeLists[0];

  let bestPrice = calcForList(basePrice, chosen, productOverrides);
  let bestList = chosen;
  let isVolumeTier = false;

  for (const candidate of activeLists) {
    const minQty = Number(candidate.min_qty || 1);
    if (minQty > 1 && Number(qty || 1) >= minQty) {
      const candPrice = calcForList(basePrice, candidate, productOverrides);
      if (candPrice < bestPrice) {
        bestPrice = candPrice;
        bestList = candidate;
        isVolumeTier = true;
      }
    }
  }

  return {
    unitPrice: bestPrice,
    appliedListId: bestList.id,
    appliedListName: bestList.name,
    isVolumeTier,
  };
}
