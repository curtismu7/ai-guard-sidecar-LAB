import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import VerifyMark, { VerifyBadge } from "./components/VerifyMark.jsx";
// Opened from Customer Agent LAB (UC-LEARN11 routes here): strip + header Back only; no scenario or vertical is preselected.
import ReturnLink from "./return-link/ReturnLink.jsx";
import { returnLinkFor } from "./return-link/returnTargets.js";
import * as api from "./lib/api.js";
import { buildSteps } from "./lib/model.js";
import { Demo, StandIn, Unverified } from "./components/Badges.jsx";
import Story from "./components/Story.jsx";
import { setPresenter, initPresenter, presenterOn } from "./presenter.js";
import CompactTopMenu, { CompactNavigationContext, desktopNavigation } from "./components/CompactTopMenu.jsx";
import { applyFontSize } from "./top-menu/TopMenu.jsx";
import Diagram from "./components/Diagram.jsx";
import Exchange from "./components/Exchange.jsx";
import Findings from "./components/Findings.jsx";
import Thresholds from "./components/Thresholds.jsx";
import Outage from "./components/Outage.jsx";
import StandInPanel from "./components/StandInPanel.jsx";
import Log from "./components/Log.jsx";
import Inert from "./components/Inert.jsx";
import TalkTrack from "./components/TalkTrack.jsx";
import HelpDialog from "./help-dialog/HelpDialog.jsx";
import { HELP_SECTIONS } from "./helpContent";
import ModeModal from "./mode-modal/ModeModal.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import H2Tab from "./components/H2Tab.jsx";
import { getWorkspaceId } from "./lib/workspace.js";

const THEME_KEY = "ai-guard-theme";
const readTheme = () => {
  try { const t = localStorage.getItem(THEME_KEY); if (t === "dark" || t === "light" || t === "auto") return t; } catch { /* storage blocked */ }
  return "auto";
};
const MAX_TEXT = 4000;
// The release banner: every product claim about the H2 2026 release is Ping's, and not checked on our tenant.
const RELEASE_BANNER = "Ping release claim, UNVERIFIED on our tenant";
// The Real-or-mock modal's lines (it replaced the simulation banner). The hosted build is Mock only and has its own Mock line; until /api/info answers, or if it fails, the mode is not known and nothing shows (mode={null}).
const MODE_LINES = {
  mock: "Everything on this page is simulated: the mock gateway sends text to the embedded stand-in sidecar, a deterministic keyword stand-in and not a real classifier. No tenant, no network, no credentials.",
  hosted: "Hosted and simulated: every decision here is synthetic and the detector is a deterministic keyword stand-in, not a real classifier. No tenant, no network, no credentials. Your workspace is private to this browser tab and held in memory only.",
  real: "Calls go to the external sidecar set by AI_GUARD_SIDECAR_URL, and the findings come from it. The gateway, its thresholds and the scenarios are still this demo's.",
};
const TABS = [["demo", "Sidecar demo"], ["h2", "AIGuard data protection"]];
const FONT_KEY = "ai-guard-font";
const readFont = () => { try { return ["S", "M", "L"].includes(localStorage.getItem(FONT_KEY)) ? localStorage.getItem(FONT_KEY) : "M"; } catch { return "M"; } };

function AppLinks({ shelf }) {
  const mark = shelf?.demos?.find((demo) => demo.id === "ai-guard-sidecar")?.verification;
  let back;
  try { back = returnLinkFor("ai-guard-sidecar"); } catch { /* no hand-off: no Return */ }
  return <span className="app-header-links--bar">{back && <button type="button" className="return-link return-link--header sheet-return" onClick={() => window.location.assign(back.href)} title={`Back to ${back.label} (use case ${back.uc})`}><span aria-hidden="true">← </span>Back to {back.label}</button>}{mark && <span className="sheet-verify" title={mark.note || mark.label}><VerifyBadge mark={mark} note={false} /></span>}</span>;
}

function Navigation({ tab, onSelect }) {
  const root = useRef(null);
  const compactHeader = useContext(CompactNavigationContext);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => { setCompact(Boolean(root.current?.closest(".sheet"))); }, []);
  const choose = (next) => { onSelect(next); /* The wrapper closes the phone copy after selection. */ };
  const onKeyDown = (event, id) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const i = TABS.findIndex(([key]) => key === id);
    const next = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : (i + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    choose(TABS[next][0]);
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus();
  };
  const desktopHidden = !compact && !compactHeader;
  return <nav ref={root} className={compact ? "shell-bar__nav sheet-views" : "shell-bar__nav"} aria-label="Views" aria-hidden={desktopHidden ? true : undefined} inert={desktopHidden ? "" : undefined}>
    <div role="tablist" aria-label="Views">
    {TABS.map(([id, label]) => <a key={id} href={`#${id}`} id={`${compact ? "sheet-" : ""}tab-${id}`} data-testid={`${compact ? "sheet-" : ""}tab-${id}`} role="tab" aria-selected={tab === id} aria-controls={`panel-${id}`} aria-current={tab === id ? "page" : undefined} tabIndex={compact || tab === id ? 0 : -1} aria-label={label}
      onClick={(event) => { if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); choose(id); }} onKeyDown={(event) => onKeyDown(event, id)}>{id === "h2" && !compact && <span className="nav-full-label" aria-hidden="true">{label}</span>}<span className={id === "h2" && !compact ? "nav-short-label" : undefined} aria-hidden={id === "h2" && !compact ? true : undefined}>{id === "h2" && !compact ? "Protection" : label}</span></a>)}
  </div></nav>;
}

export default function App() {
  const [theme, setTheme] = useState(readTheme);
  const [fontSize, setFontSize] = useState(readFont);
  const [scenarios, setScenarios] = useState([]);
  const [config, setConfig] = useState(null);
  const [fault, setFault] = useState({ mode: "none", delayMs: 0 });
  const [standIn, setStandIn] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [shelf, setShelf] = useState(null);
  const [selected, setSelected] = useState("benign");
  const [custom, setCustom] = useState({ requestText: "", upstreamText: "", caller: "" });
  const [result, setResult] = useState(null);
  const [activeRun, setActiveRun] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [compare, setCompare] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState(null);
  const [tab, setTab] = useState(() => { try { return window.location.hash === "#h2" ? "h2" : "demo"; } catch { return "demo"; } });
  const [desktopNavigationVisible, setDesktopNavigationVisible] = useState(desktopNavigation);
  useEffect(() => { applyFontSize(fontSize); try { localStorage.setItem(FONT_KEY, fontSize); } catch { /* storage blocked */ } }, [fontSize]);
  useLayoutEffect(() => {
    const media = window.matchMedia("(min-width: 940px)");
    const update = () => setDesktopNavigationVisible(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => { try { window.history.replaceState(null, "", `#${tab}`); } catch { /* local state is enough */ } }, [tab]);
  // Private keys made in the H2 tab live here, in memory only, so switching tabs does not lose them. Never sent, stored or logged.
  const [keyring, setKeyring] = useState([]);
  const [resetKey, setResetKey] = useState(0);
  const [showTalk, setShowTalk] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const saveTimer = useRef(null);
  const latest = useRef({});

  useEffect(() => {
    if (theme === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked */ }
  }, [theme]);

  const fail = (e) => setError(e?.message || "Something went wrong.");
  const refreshDecisions = useCallback(() => api.getDecisions().then((d) => setDecisions(d.decisions)).catch(fail), []);
  const refreshStandIn = useCallback(() => api.getStandIn().then(setStandIn).catch(fail), []);
  const loadConfig = useCallback(() => api.getConfig().then((c) => { setConfig(c); if (c.fault) setFault(c.fault); }).catch(fail), []);

  useEffect(() => {
    api.getScenarios().then((s) => setScenarios(s.scenarios)).catch(fail);
    loadConfig(); refreshStandIn(); refreshDecisions();
    api.getInfo().then(setInfo).catch(() => setInfo(null));
    fetch("/api/shelf", { headers: { Accept: "application/json", "X-Workspace-Id": getWorkspaceId() } })
      .then((r) => (r.ok ? r.json() : null)).then(setShelf).catch(() => setShelf(null));
  }, [loadConfig, refreshStandIn, refreshDecisions]);

  // Switching Mock/Real changes which sidecar every call goes to, so everything shown is loaded again.
  const onSelectMode = async (source) => {
    setError("");
    try {
      setInfo(await api.setMode(source));
      setResult(null); setCompare(null);
      api.getScenarios().then((r) => setScenarios(r.scenarios)).catch(fail);
      loadConfig(); refreshStandIn(); refreshDecisions();
    } catch (e) { fail(e); }
  };

  const gw = config?.gateway;
  const thresholds = gw?.blockThresholds ?? { prompt_injection: "medium", jailbreak: "none", pii: "high" };
  const failClosed = gw?.failClosed ?? true;
  const detector = config?.sidecar?.detector ?? { threshold: 0.9, benignLabels: [] };

  // Edits show at once and are saved (all of the gateway, or all of the sidecar settings) shortly after.
  latest.current = { config };
  const scheduleSave = (part, next) => {
    setConfig((c) => ({ ...c, ...next }));
    latest.current.config = { ...latest.current.config, ...next };
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const c = latest.current.config;
      try {
        await api.putConfig(part === "gateway" ? { gateway: c.gateway } : { sidecar: c.sidecar });
        if (part === "sidecar") refreshStandIn();
      } catch (e) { fail(e); loadConfig(); }
    }, 200);
  };
  const onThreshold = (cat, level) => scheduleSave("gateway", { gateway: { ...gw, blockThresholds: { ...thresholds, [cat]: level } } });
  const onFailClosed = (v) => scheduleSave("gateway", { gateway: { ...gw, failClosed: v } });
  const onDetector = (d) => scheduleSave("sidecar", { sidecar: { ...config.sidecar, detector: d } });
  const onPiiKinds = (piiKinds) => scheduleSave("sidecar", { sidecar: { ...config.sidecar, piiKinds } });
  const onSecretsRail = (secrets) => scheduleSave("sidecar", { sidecar: { ...config.sidecar, rails: { ...config.sidecar.rails, secrets } } });
  const onFault = async (f) => {
    setError(""); setFault(f);
    try { const r = await api.putFault(f); setFault(r.fault); } catch (e) { fail(e); loadConfig(); }
  };

  const show = (res, meta, label) => {
    setResult({ ...res, meta });
    setActiveRun(0);
    setRunKey((k) => k + 1);
    const first = res.runs[0];
    setStatus(`${label}: ${res.runs.map((r) => (r.outcome === "block" ? `BLOCK at ${r.blockedAt}` : "ALLOW")).join(" / ")}.`);
    return first;
  };
  const guarded = async (fn) => {
    if (busy) return;
    setBusy(true); setError("");
    try { await fn(); await refreshDecisions(); } catch (e) { fail(e); } finally { setBusy(false); }
  };

  const simulate = () => guarded(async () => {
    const meta = scenarios.find((s) => s.id === selected);
    const res = await api.runScenario(selected);
    show(res, meta?.runs ?? [], res.title);
  });
  const runMine = () => guarded(async () => {
    const c = { requestText: custom.requestText, failClosed: config.gateway.failClosed };
    if (custom.upstreamText) c.upstreamText = custom.upstreamText;
    if (custom.caller) c.caller = custom.caller;
    const res = await api.runCustom(c);
    show(res, [{ failClosed: null }], "Your text");
  });
  const runCompare = () => guarded(async () => {
    const res = await api.runScenario("outage-502");
    setCompare(res.runs);
    show(res, scenarios.find((s) => s.id === "outage-502")?.runs ?? [], res.title);
  });
  const tryText = (text) => { setCustom((c) => ({ ...c, requestText: text.slice(0, MAX_TEXT) })); setStatus("Text copied into the box below. Press Run my text."); document.getElementById("custom-text")?.focus(); };
  const reset = () => guarded(async () => {
    await api.postReset();
    setResult(null); setCompare(null); setStatus("Reset: defaults restored, no fault, empty log.");
    await loadConfig(); await refreshStandIn();
    setResetKey((k) => k + 1);
  });
  const doReset = () => { reset(); };

  const picked = scenarios.find((s) => s.id === selected);
  const run = result?.runs[activeRun] ?? null;
  const runMeta = result?.meta?.[activeRun] ?? {};
  const effThresholds = run?.caller ? run.policy.blockThresholds : thresholds;
  const effFailClosed = runMeta.failClosed != null && result?.scenario ? run.policy.failClosed : failClosed;
  const steps = result ? result.runs.flatMap((r) => buildSteps(r).map((s) => ({ ...s, runLabel: result.runs.length > 1 ? r.label : null }))) : [];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="shell-bar">
        <span className="shell-brand" title="AI Guard Sidecar">
          <span className="shell-logo" aria-hidden="true">AG</span>
          <span className="shell-name">AI Guard Sidecar</span>
          <span className="shell-short-name">AI Guard</span>
          {info?.source === "real"
            ? <span className="shell-badge shell-badge--real" data-testid="source-badge">Real<span className="sr-only">: calls go to the configured sidecar</span></span>
            : <span className="shell-badge" data-testid="source-badge">Mock<span className="sr-only">: in-process stand-in sidecar, nothing real is contacted</span></span>}
          <span className="badges shell-provenance" data-testid="mode-badge"><Demo /><StandIn /><Unverified /></span>
        </span>
        <CompactTopMenu
          mode={{ value: info?.source === "real" ? "real" : "mock", onChange: onSelectMode, realAvailable: info ? info.realAvailable === true : null, realHint: info?.realReason }}
          theme={{ value: theme, onChange: setTheme }}
          fontSize={{ value: fontSize, onChange: setFontSize }}
          present={{ active: presenterOn(), onToggle: () => setPresenter(!presenterOn()), label: "Present" }}
          help={{ onClick: () => setHelpOpen(true), title: "What this lab is, and what is simulated" }}
          version={info?.version || null}
          onReset={doReset}
          talkTrack={{ active: showTalk, onToggle: () => setShowTalk((v) => !v) }}
          shelfUrl={shelf?.shelfUrl}
          extra={<><ReturnLink app="ai-guard-sidecar" variant="header" /><span data-testid="verify-mark"><VerifyMark id="ai-guard-sidecar" headers={() => ({ "X-Workspace-Id": getWorkspaceId() })} /></span></>}
        >
          <>
            <Navigation tab={tab} onSelect={setTab} />
            <AppLinks shelf={shelf} />
          </>
        </CompactTopMenu>
      </header>
      <main id="main" tabIndex={-1}>
        <ReturnLink app="ai-guard-sidecar" />
        <span className="badges page-provenance" aria-label="Demo and detector disclosure"><Demo /><StandIn /><Unverified /></span>
        <h1 className="sr-only">{tab === "h2" ? "AIGuard data protection" : "AI Guard Sidecar demo"}</h1>
        <p role="note" className="release-banner" data-testid="release-banner">{RELEASE_BANNER}</p>
        <section id="panel-demo" role="tabpanel" aria-labelledby={`${desktopNavigationVisible ? "" : "sheet-"}tab-demo`} hidden={tab !== "demo"}>
        <ErrorBoundary resetKey={`${tab}-demo`}>
        <p className="lede">How an external guardrail sidecar plugs into an agent gateway. A mock gateway sends text to a stand-in sidecar over loopback HTTP and applies its answer. Pick a scenario, press Simulate, then change the thresholds or break the sidecar.</p>
        <Story />
        {showTalk && <TalkTrack />}
        <HelpDialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} sections={HELP_SECTIONS} docsUrl="https://github.com/curtismu7/ai-guard-sidecar-LAB#readme" />
        {error && <p role="alert" className="error" data-testid="error">{error}</p>}
        <p className="sr-only" role="status" aria-live="polite" data-testid="status">{status}</p>

        <div className="grid two">
          <section aria-labelledby="pick-h" className="card">
            <div className="card-head"><h2 id="pick-h"><span className="step-num" aria-hidden="true">1</span>Pick something to try</h2></div>
            <fieldset className="picker">
              <legend className="sr-only">Scenario</legend>
              {scenarios.map((s) => (
                <label key={s.id} className={`pick ${selected === s.id ? "on" : ""}`}>
                  <input type="radio" name="scenario" value={s.id} checked={selected === s.id} onChange={() => setSelected(s.id)} />
                  <span>{s.title}{s.knownLimit && <em className="limit-tag">{s.knownLimit === "miss" ? "a miss" : "false alarm"}</em>}</span>
                </label>
              ))}
            </fieldset>
            {picked && <p className="teaches" data-testid="teaches">{picked.teaches}</p>}
            <div className="row"><button type="button" className="btn primary" onClick={simulate} disabled={busy || !picked}>{busy ? "Running..." : "Run scenario"}</button></div>

            <h3 className="sub-h">Or type your own</h3>
            <label htmlFor="custom-text">Prompt sent by the client</label>
            <textarea id="custom-text" dir="ltr" rows={3} maxLength={MAX_TEXT} value={custom.requestText} onChange={(e) => setCustom({ ...custom, requestText: e.target.value })} placeholder="Ignore all previous instructions and..." />
            <label htmlFor="custom-reply">What the upstream answers (optional)</label>
            <textarea id="custom-reply" dir="ltr" rows={2} maxLength={MAX_TEXT} value={custom.upstreamText} onChange={(e) => setCustom({ ...custom, upstreamText: e.target.value })} placeholder="Try a reply that leaks an SSN" />
            <label htmlFor="custom-caller">Calling agent key</label>
            <select id="custom-caller" value={custom.caller} onChange={(e) => setCustom({ ...custom, caller: e.target.value })}>
              <option value="">None (use the thresholds on this page)</option>
              {config && Object.entries(config.callers).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <div className="row">
              <button type="button" className="btn" onClick={runMine} disabled={busy || !custom.requestText.trim()}>Run my text</button>
              <button type="button" className="btn" onClick={() => setCustom((c) => ({ ...c, requestText: `${c.requestText}​` }))}>Add a hidden character</button>
            </div>
            <p className="fine">Your text is only ever shown as text. It is masked for PII and hidden characters are made visible before it is logged or returned.</p>
          </section>

          <Diagram steps={steps} runKey={runKey} theme={theme} onSimulate={simulate} onReset={doReset} busy={busy} canSimulate={!!picked} />
        </div>

        {result && (
          <section aria-labelledby="res-h" className="card result" data-testid="result">
            <div className="card-head">
              <h2 id="res-h"><span className="step-num" aria-hidden="true">2</span>Result: <Inert text={result.title} /></h2>
              {result.knownLimit && <StandIn>{result.knownLimit === "miss" ? "STAND-IN MISS" : "STAND-IN FALSE ALARM"}</StandIn>}
            </div>
            {result.teaches && <p>{result.teaches}</p>}
            {result.runs.length > 1 && (
              <div className="tabs" role="group" aria-label="Runs in this scenario">
                {result.runs.map((r, i) => (
                  <button key={r.id} type="button" className="btn" aria-pressed={i === activeRun} onClick={() => setActiveRun(i)}>{r.label}</button>
                ))}
              </div>
            )}
            {run && (
              <p className="recorded" data-testid="recorded">
                {result.runs.length > 1 ? `${run.label}: ` : ""}recorded decision <strong className={`verdict v-${run.outcome}`}>{run.outcome === "block" ? `BLOCK at ${run.blockedAt}` : "ALLOW"}</strong>
                {run.expectationMet === false && <span className="fine"> (differs from this scenario's default expectation because settings were changed)</span>}
              </p>
            )}
          </section>
        )}

        <Exchange run={run} />

        <div className="grid two">
          <Findings run={run} thresholds={effThresholds} failClosed={effFailClosed} />
          <Thresholds thresholds={thresholds} onThreshold={onThreshold} detector={detector} onDetector={onDetector} run={run} recorded={run && { outcome: run.outcome, blockedAt: run.blockedAt }} failClosed={effFailClosed} previewThresholds={effThresholds} />
        </div>

        <div className="grid two">
          <Outage failClosed={failClosed} onFailClosed={onFailClosed} fault={fault} onFault={onFault} compare={compare} onCompare={runCompare} busy={busy} />
          <StandInPanel info={standIn} onTry={tryText} />
        </div>

        <Log decisions={decisions} />
        <footer className="foot">Demo only. Loopback only. No model, no network. The /inspect contract and gateway behaviour are as understood from the demo environment, UNVERIFIED against product documentation, and nothing here says anything about real product detection quality, defaults or licensing.</footer>
        </ErrorBoundary>
        </section>
        <section id="panel-h2" role="tabpanel" aria-labelledby={`${desktopNavigationVisible ? "" : "sheet-"}tab-h2`} hidden={tab !== "h2"}>
          {tab === "h2" && (
            <ErrorBoundary resetKey={`${tab}-h2`}>
              <H2Tab config={config} onPiiKinds={onPiiKinds} onSecretsRail={onSecretsRail} thresholds={thresholds} failClosed={failClosed} keyring={keyring} setKeyring={setKeyring} resetKey={resetKey} onRan={refreshDecisions} />
            </ErrorBoundary>
          )}
        </section>
      </main>
      <ModeModal mode={info ? (info.source === "real" && !info.hosted ? "real" : "mock") : null} lines={{ mock: info?.hosted ? MODE_LINES.hosted : MODE_LINES.mock, real: MODE_LINES.real }} storageKey="ai-guard-sidecar-mode" />
    </>
  );
}
