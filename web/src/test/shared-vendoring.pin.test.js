// Shared UI copies are byte-identical to the immutable canonical source selected for this conversion.
// No copy is edited in this lab: change AI-DEMO-Standalone first, then re-vendor every owned file.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const CANONICAL = "da1b968c1eb3b4824cc2a685fb261a6a5669a052";
const PACKAGES = [
  { dir: "src/top-menu", shared: "shared/top-menu", files: ["TopMenu.jsx", "top-menu.css", "ReleaseNotes.jsx"], pin: "top-menu.sha256", pinned: ["TopMenu.jsx", "top-menu.css"] },
  { dir: "src/mode-modal", shared: "shared/mode-modal", files: ["ModeModal.jsx", "mode-modal.css"], pin: "mode-modal.sha256", pinned: ["ModeModal.jsx", "mode-modal.css"] },
  { dir: "src/components", shared: "shared/json", files: ["JsonPane.jsx", "JsonPane.css"], pins: ["JsonPane.sha256", "JsonPane.css.sha256"] },
  { dir: "src/floating-dialog", shared: "shared/floating-dialog", files: ["FloatingDialog.jsx", "floating-dialog.css", "floating-dialog.test.jsx", "geometry.js", "useFloatingPanel.js"], pin: "floating-dialog.sha256" },
];
const canonical = (file) => execFileSync("git", ["-C", process.env.FINAL_UI_META || path.join(process.env.HOME, "Development", "AI-DEMO-Standalone"), "show", `${CANONICAL}:${file}`]);
const hash = (value) => createHash("sha256").update(value).digest("hex");

describe("vendored final-UI source", () => {
  it.each(PACKAGES)("has the canonical bytes for $shared", ({ dir, shared, files }) => {
    for (const file of files) {
      const local = fs.readFileSync(path.join(process.cwd(), dir, file));
      expect(hash(local), `${dir}/${file} differs from ${shared}`).toBe(hash(canonical(`${shared}/${file}`)));
    }
  });

  it("pins the top-menu, mode-modal and JSON panes to their copied bytes", () => {
    const packages = [...PACKAGES.filter((p) => p.pinned), { dir: "src/components", pin: "JsonPane.sha256", pinned: ["JsonPane.jsx"] }, { dir: "src/components", pin: "JsonPane.css.sha256", pinned: ["JsonPane.css"] }];
    for (const p of packages) {
      const expected = p.pinned.map((name) => `${hash(fs.readFileSync(path.join(process.cwd(), p.dir, name)))}  ${name}`).join("\n") + "\n";
      expect(fs.readFileSync(path.join(process.cwd(), p.dir, p.pin), "utf8"), p.pin).toBe(expected);
    }
  });
});
