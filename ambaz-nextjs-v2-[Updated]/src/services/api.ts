const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | undefined>;
}

export async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, ...fetchOptions } = options;

  let url = `${BASE_URL}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
    ...fetchOptions,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  // Legacy Ambaz types require numeric price and availability internally.
  // Only the grocery UI adapter receives these sentinels; wire prices remain null.
  // Professional UI must read catalogue.packagings, never the legacy fields.
  if (endpoint.startsWith('/api/grocery-') && result.source === 'supabase') {
    const adapt = (product: { catalogue?: unknown; price?: number | null; availability?: string | null }) =>
      product.catalogue ? {...product,price:0,availability:'out-of-stock'} : product;
    if (Array.isArray(result.products)) result.products = result.products.map(adapt);
    if (result.product) result.product = adapt(result.product);
  }
  return result;
}
