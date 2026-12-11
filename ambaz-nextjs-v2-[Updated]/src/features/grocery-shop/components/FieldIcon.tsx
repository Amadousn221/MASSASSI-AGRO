const paths = {
  farm: 'M2 20h20M4 20v-9l6-5 6 5v9M2 12l8-7 8 7M8 20v-5h4v5M19 16V4m-3 0 3 3 3-3m-4 7 1 1 3-3',
  leaf: 'M4 20 16 8M6 18C0 6 13 5 21 3c0 11-4 19-15 15ZM11 13h5',
  box: 'm3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5V14',
  truck: 'M2 16V5h13v11H8m7-8h4l3 4v4h-1m-6 0h1M6 14a3 3 0 1 0 .01 0M19 14a3 3 0 1 0 .01 0M2 9h7',
  shop: 'M4 12v9h16v-9M2 9l3-6h14l3 6a2.5 3 0 0 1-5 0 2.5 3 0 0 1-5 0 2.5 3 0 0 1-5 0 2.5 3 0 0 1-5 0ZM9 21v-6h6v6',
  kitchen: 'M2 17h20M4 17a8 8 0 1 1 16 0M12 9V5m-2 0h4M3 20h18',
  person: 'M12 3a4 4 0 1 0 .01 0M4 21v-2a8 6 0 0 1 16 0v2',
  scale: 'M12 3v17m-5 1h10M3 6h18M5 6l-4 9h8L5 6Zm14 0-4 9h8l-4-9ZM1 15q4 5 8 0m6 0q4 5 8 0',
  list: 'M8 4H4v18h16V4h-4M9 2h6v4H9zM8 12l2 2 5-5M8 18h8',
  basket: 'M2 10h20l-3 11H5zM6 10l5-7m7 7-5-7M9 14v3m6-3v3',
  depot: 'M2 21V9l10-6 10 6v12H2Zm4 0V11h12v10M6 15h12m-12 3h12',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
};
export type SymbolName = keyof typeof paths;
export function FieldIcon({ name }: { name: SymbolName }) {
  return (
    <svg
      aria-hidden="true"
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
