import React, { useEffect, useRef } from "react";
import TopMenu from "../top-menu/TopMenu.jsx";

// The navigation child scopes its IDs to its rendering context with a React ref.
// Keyboard and selection behavior around the pinned TopMenu, without duplicating its open state.
export default function CompactTopMenu({ children, ...props }) {
  const root = useRef(null);
  const menu = () => root.current?.querySelector('[data-testid="menu-button"]');
  const sheet = () => root.current?.querySelector('[data-testid="menu-sheet"]');
  const dismiss = () => {
    if (!sheet()) return false;
    menu()?.click();
    menu()?.focus({ preventScroll: true });
    return true;
  };
  useEffect(() => {
    const key = (event) => {
      if (event.key !== "Escape" || !sheet()) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    };
    const outside = (event) => { if (sheet() && !root.current?.contains(event.target)) dismiss(); };
    const restoreAfterTool = () => {
      if (sheet()?.contains(document.activeElement) && document.activeElement?.matches(".sheet__tools button")) {
        requestAnimationFrame(() => { if (!document.querySelector('[role="dialog"]')) menu()?.focus(); });
      }
    };
    // The body gutter is 16px per side: a 932px viewport is the first 900px shell.
    const desktop = window.matchMedia("(min-width: 932px)");
    const breakpoint = () => { if (desktop.matches) dismiss(); };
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
  return <span ref={root} className="compact-top-menu" onClick={(event) => {
    if (sheet() && event.target.closest('.sheet [role="tab"]')) dismiss();
  }}><TopMenu {...props}>{children}</TopMenu></span>;
}
