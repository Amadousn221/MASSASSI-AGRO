'use client';

import { GroceryAnnouncementBar } from './GroceryAnnouncementBar';
import { Logo } from './Logo';
import { GroceryDesktopNav } from './GroceryDesktopNav';
import { GroceryHeaderActions } from './GroceryHeaderActions';
import { SearchBar } from './SearchBar';
import { AllCategoriesButton } from './AllCategoriesButton';
import { MobileNav } from './MobileNav';
import { useUIStore } from '@/store/uiStore';
import { useCartStore } from '@/store/cartStore';
import { isGrocerySlug } from '@/utils/storefront';

function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={28} height={28}>
      <path d="M3 4H21V6H3V4ZM3 11H21V13H3V11ZM3 18H21V20H3V18Z" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={26} height={26}>
      <path d="M18.031 16.6168L22.3137 20.8995L20.8995 22.3137L16.6168 18.031C15.0769 19.263 13.124 20 11 20C6.032 20 2 15.968 2 11C2 6.032 6.032 2 11 2C15.968 2 20 6.032 20 11C20 13.124 19.263 15.0769 18.031 16.6168ZM16.0247 15.8748C17.2475 14.6146 18 12.8956 18 11C18 7.1325 14.8675 4 11 4C7.1325 4 4 7.1325 4 11C4 14.8675 7.1325 18 11 18C12.8956 18 14.6146 17.2475 15.8748 16.0247L16.0247 15.8748Z" />
    </svg>
  );
}

function IconShoppingBag() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={26} height={26}>
      <path d="M9 6H15C15 4.34315 13.6569 3 12 3C10.3431 3 9 4.34315 9 6ZM7 6C7 3.23858 9.23858 1 12 1C14.7614 1 17 3.23858 17 6H20C20.5523 6 21 6.44772 21 7V21C21 21.5523 20.5523 22 20 22H4C3.44772 22 3 21.5523 3 21V7C3 6.44772 3.44772 6 4 6H7ZM5 8V20H19V8H5ZM9 10C9 11.6569 10.3431 13 12 13C13.6569 13 15 11.6569 15 10H17C17 12.7614 14.7614 15 12 15C9.23858 15 7 12.7614 7 10H9Z" />
    </svg>
  );
}

function GroceryMobileIcons() {
  const { openSearch } = useUIStore();
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const cartItems = useCartStore((s) => s.items);
  const cartCount = cartItems
    .filter((i) => isGrocerySlug(i.slug))
    .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="gh-mobile-icons">
      <button
        onClick={openSearch}
        aria-label="Rechercher"
        className="gh-mobile-icon-btn"
      >
        <IconSearch />
      </button>
      <button
        onClick={openCartDrawer}
        aria-label="Ouvrir le panier"
        className="gh-mobile-icon-btn gh-mobile-cart-btn"
      >
        <IconShoppingBag />
        <span className="gh-mobile-badge">{cartCount}</span>
      </button>
    </div>
  );
}

export function GroceryHeader() {
  const { openMobileMenu } = useUIStore();

  return (
    <>
      <GroceryAnnouncementBar professional announcements={['Aperçu professionnel', 'Conditions commerciales à confirmer']} />

      <header
        className="grocery-main-header"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 200,
          backgroundColor: '#fff',
          overflow: 'visible',
        }}
      >
        {/* Row 1: Logo | Search | Actions */}
        <div className="grocery-header-top">
          <div className="container-main gh-top-inner">

            {/* LEFT — desktop: hamburger(hidden)+logo  |  mobile: hamburger only */}
            <div className="gh-col-left">
              <button
                onClick={openMobileMenu}
                aria-label="Ouvrir le menu"
                className="grocery-mobile-menu-btn"
              >
                <IconMenu />
              </button>
              <span className="gh-desktop-logo">
                <Logo href="/home/grocery-shop" src={null} alt="MASSASSI-AGRO" />
              </span>
            </div>

            {/* CENTER — desktop: search bar  |  mobile: logo */}
            <div className="gh-col-center">
              <div className="grocery-search-wrap">
                <SearchBar />
              </div>
              <span className="gh-mobile-logo">
                <Logo href="/home/grocery-shop" src={null} alt="MASSASSI-AGRO" />
              </span>
            </div>

            {/* RIGHT — desktop: full actions  |  mobile: search+cart icons */}
            <div className="gh-col-right">
              <span className="gh-desktop-actions">
                <GroceryHeaderActions />
              </span>
              <GroceryMobileIcons />
            </div>

          </div>
        </div>

        {/* Row 2: Categories | Nav | Call Us  (desktop only) */}
        <div className="grocery-header-nav">
          <div
            className="container-main grocery-nav-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '20% 60% 20%',
              alignItems: 'center',
              height: '56px',
            }}
          >
            <div style={{ justifySelf: 'start', alignSelf: 'stretch', display: 'flex', alignItems: 'center' }}>
              <AllCategoriesButton />
            </div>

            <div className="grocery-desktop-nav-wrapper" style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <GroceryDesktopNav />
            </div>

            <span className="grocery-callus" style={{ justifySelf: 'end', fontSize: '14px' }}>Espace professionnel</span>
          </div>
        </div>
      </header>

      <MobileNav />

      
    </>
  );
}
