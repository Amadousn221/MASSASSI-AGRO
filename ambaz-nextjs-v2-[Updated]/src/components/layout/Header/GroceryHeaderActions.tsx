'use client';

import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { isGrocerySlug } from '@/utils/storefront';

function IconUser({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size}>
      <path d="M4 22C4 17.5817 7.58172 14 12 14C16.4183 14 20 17.5817 20 22H18C18 18.6863 15.3137 16 12 16C8.68629 16 6 18.6863 6 22H4ZM12 13C8.685 13 6 10.315 6 7C6 3.685 8.685 1 12 1C15.315 1 18 3.685 18 7C18 10.315 15.315 13 12 13ZM12 11C14.21 11 16 9.21 16 7C16 4.79 14.21 3 12 3C9.79 3 8 4.79 8 7C8 9.21 9.79 11 12 11Z" />
    </svg>
  );
}

function IconShoppingBag({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size}>
      <path d="M9 6H15C15 4.34315 13.6569 3 12 3C10.3431 3 9 4.34315 9 6ZM7 6C7 3.23858 9.23858 1 12 1C14.7614 1 17 3.23858 17 6H20C20.5523 6 21 6.44772 21 7V21C21 21.5523 20.5523 22 20 22H4C3.44772 22 3 21.5523 3 21V7C3 6.44772 3.44772 6 4 6H7ZM5 8V20H19V8H5ZM9 10C9 11.6569 10.3431 13 12 13C13.6569 13 15 11.6569 15 10H17C17 12.7614 14.7614 15 12 15C9.23858 15 7 12.7614 7 10H9Z" />
    </svg>
  );
}

function CountBadge({ count }: { count: number }) {
  return (
    <span
      style={{
        position: 'absolute',
        top: '-9px',
        right: '-10px',
        minWidth: '18px',
        height: '18px',
        padding: '0 5px',
        borderRadius: '9999px',
        backgroundColor: '#1B8057',
        color: '#fff',
        fontSize: '10px',
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
        border: '2px solid #fff',
      }}
    >
      {count}
    </span>
  );
}

const iconBtnStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#222',
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  padding: 0,
  transition: 'color 180ms ease, transform 180ms ease',
};

function hoverIn(e: React.MouseEvent<HTMLElement>) { e.currentTarget.style.color = '#1E7A3C'; e.currentTarget.style.transform = 'translateY(-2px)'; }
function hoverOut(e: React.MouseEvent<HTMLElement>) { e.currentTarget.style.color = '#222'; e.currentTarget.style.transform = 'translateY(0)'; }

export function GroceryHeaderActions() {
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const cartItems = useCartStore((s) => s.items);

  const groceryCartItems = cartItems.filter((i) => isGrocerySlug(i.slug));
  const totalCartItems = groceryCartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', justifySelf: 'end' }}>
      <Link href="/login" style={{ ...iconBtnStyle, textDecoration: 'none' }} aria-label="Mon compte" onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
        <IconUser />
      </Link>
      <button onClick={openCartDrawer} style={iconBtnStyle} aria-label="Ouvrir le panier" onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
        <IconShoppingBag />
        <CountBadge count={totalCartItems} />
      </button>
    </div>
  );
}
