import React, { createContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import TopMenu from "../top-menu/TopMenu.jsx";

export const CompactNavigationContext = createContext(true);
// The full-bleed border box minus its 40px padding: the 900px shell-content query starts at 940px.
export const desktopNavigation = () => window.matchMedia("(min-width: 940px)").matches;

// The navigation child scopes its IDs to its rendering context with a React ref.
// Keyboard and selection behavior around the pinned TopMenu, without duplicating its open state.
export default function CompactTopMenu({ children, ...props }) {
  const root = useRef(null);
  const [desktop, setDesktop] = useState(desktopNavigation);
  useLayoutEffect(() => {
    const media = window.matchMedia("(min-width: 940px)");
    const update = () => setDesktop(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  const menu = () => root.current?.querySelector('[data-testid="menu-button"]');
  const sheet = () => root.current?.querySelector('[data-testid="menu-sheet"]');
  const dismiss = (focusMenu = true) => {
    if (!sheet()) return false;
    const destination = focusMenu || !desktopNavigation() ? menu() : root.current?.querySelector('.top-menu__row > .shell-bar__nav [role="tab"][aria-selected="true"]');
    menu()?.click();
    (destination || menu())?.focus({ preventScroll: true });
    return true;
  };
  useEffect(() => {
    const key = (event) => {
      if (event.key !== "Escape" || !sheet()) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    };
    const outside = (event) => {
      const openSheet = sheet();
      // TopMenu toggles sheetOpen during its bubble handler, after this capture listener.
      // A menu click that found no open sheet must not immediately close the new one.
      if (openSheet && !openSheet.contains(event.target)) dismiss();
    };
    const restoreAfterTool = () => {
      if (sheet()?.contains(document.activeElement) && document.activeElement?.matches(".sheet__tools button")) {
        requestAnimationFrame(() => { if (!document.querySelector('[role="dialog"]')) menu()?.focus(); });
      }
    };
    const desktop = window.matchMedia("(min-width: 940px)");
    const breakpoint = () => { if (desktop.matches) dismiss(false); };
    desktop.addEventListener("change", breakpoint);
    document.addEventListener("keydown", key, true);
    document.addEventListener("click", outside, true);
    document.addEventListener("click", restoreAfterTool, true);
    return () => {
      desktop.removeEventListener("change", breakpoint);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("click", outside, true);
      document.removeEventListener("click", restoreAfterTool, true);
    };
  }, []);
  return <CompactNavigationContext.Provider value={desktop}><span ref={root} className="compact-top-menu" onClick={(event) => {
    if (!menu() && event.target.closest('.sheet [role="tab"]')) dismiss(false);
    else if (sheet() && event.target.closest('.sheet [role="tab"]')) dismiss();
  }}><TopMenu {...props}>{children}</TopMenu></span></CompactNavigationContext.Provider>;
}
