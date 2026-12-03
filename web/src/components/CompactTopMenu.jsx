import { useEffect, useRef } from "react";
import TopMenu from "../top-menu/TopMenu.jsx";

// Keyboard and selection behavior around the pinned TopMenu, without duplicating its open state.
export default function CompactTopMenu(props) {
  const root = useRef(null);
  const menu = () => root.current?.querySelector('[data-testid="menu-button"]');
  const sheet = () => root.current?.querySelector('[data-testid="menu-sheet"]');
  const dismiss = () => {
    if (!sheet()) return;
    menu()?.click();
    menu()?.focus({ preventScroll: true });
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
    document.addEventListener("keydown", key, true);
    document.addEventListener("click", outside, true);
    document.addEventListener("click", restoreAfterTool, true);
    return () => {
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("click", outside, true);
      document.removeEventListener("click", restoreAfterTool, true);
    };
  }, []);
  return <span ref={root} className="compact-top-menu" onClick={(event) => {
    if (sheet() && event.target.closest('.sheet [role="tab"]')) dismiss();
  }}><TopMenu {...props} /></span>;
}
