import type { Product } from "@/features/demo/catalog";

export function ProductArt({ kind }: { kind: Product["illustration"] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 120" className="product-art">
      <ellipse cx="90" cy="103" rx="51" ry="6" fill="#233c2a" opacity=".08" />
      {kind === "onion" && (
        <>
          <path
            d="M90 25C82 45 48 48 48 75a42 29 0 0 0 84 0c0-27-34-30-42-50Z"
            fill="#c28f76"
          />
          <path
            d="M90 29c-18 21-20 51-6 72M90 29c18 21 20 51 6 72"
            fill="none"
            stroke="#8b5c4c"
            strokeWidth="2"
          />
          <path
            d="M89 28 82 15m10 12 9-12"
            stroke="#6c8050"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "potato" && (
        <>
          <ellipse
            cx="70"
            cy="70"
            rx="35"
            ry="25"
            transform="rotate(-20 70 70)"
            fill="#c8a16c"
          />
          <ellipse
            cx="111"
            cy="77"
            rx="30"
            ry="23"
            transform="rotate(20 111 77)"
            fill="#d7b57c"
          />
          <path
            d="m59 60 3 2m16 22 3 1m33-18 3 2m-17 15 3 1"
            stroke="#957346"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "tomato" && (
        <>
          <circle cx="72" cy="70" r="32" fill="#b8523e" />
          <circle cx="115" cy="77" r="26" fill="#d16a4c" />
          <path
            d="m72 40-10 15 11-5 11 5-7-15m38 13-8 10 9-3 9 4-5-11"
            fill="#426b43"
            stroke="#426b43"
            strokeWidth="3"
          />
        </>
      )}
      {kind === "orange" && (
        <>
          <circle cx="70" cy="72" r="29" fill="#de943e" />
          <circle cx="113" cy="75" r="27" fill="#edb35b" />
          <path d="M73 44c4-20 21-23 32-15-9 14-22 20-32 15Z" fill="#587748" />
        </>
      )}
      {kind === "mango" && (
        <>
          <path
            d="M110 27c37 12 42 42 14 64-28 23-72 18-79-12-7-30 35-63 65-52Z"
            fill="#e1ad59"
          />
          <path
            d="M110 27c-17-5-37 2-50 18 21-8 40-3 51 7 11-7 14-15-1-25Z"
            fill="#bd7952"
          />
          <path d="M111 30c-6-20 9-25 25-22-4 15-14 24-25 22Z" fill="#587748" />
        </>
      )}
      {kind === "rice" && (
        <>
          <path
            d="M67 34h46l-5 14c28 28 32 55-18 55S40 76 72 48Z"
            fill="#c6b69a"
          />
          <path d="M70 45h40M62 76h56" stroke="#8f8068" strokeWidth="2" />
          <path d="M85 87c-14-11-14-18 0-24 14 6 14 13 0 24Z" fill="#f7f2df" />
        </>
      )}
    </svg>
  );
}
