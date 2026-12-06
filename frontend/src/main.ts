import "./styles/main.scss";

type HealthResponse = {
  status: string;
  app?: string;
  mode?: string;
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Application root element was not found.");
}

async function checkApi(): Promise<string> {
  try {
    const response = await fetch("/api/health", { credentials: "include" });
    if (!response.ok) return "API responded, but reported an error.";
    const health = (await response.json()) as HealthResponse;
    return health.status === "ok" ? "Node.js API connected" : "API status is unknown";
  } catch {
    return "API unavailable — start the Node.js server on port 8000";
  }
}

const apiStatus = await checkApi();

app.innerHTML = `
  <main class="architecture-preview">
    <div class="preview-glow preview-glow--one"></div>
    <div class="preview-glow preview-glow--two"></div>
    <section class="preview-card">
      <div class="brand-row">
        <span class="brand-symbol">P</span>
        <span class="brand-name">PROTON <b>EXAM</b></span>
        <span class="version-pill">V2.6 FOUNDATION</span>
      </div>
      <p class="eyebrow">THE NEXT GENERATION STARTS HERE</p>
      <h1>A stronger foundation.<br /><span>A smarter assessment platform.</span></h1>
      <p class="intro">The new TypeScript frontend is running independently while the V2.5.1 application remains preserved.</p>
      <div class="stack-grid">
        <div><strong>TypeScript</strong><small>Application layer</small></div>
        <div><strong>SCSS</strong><small>Design system</small></div>
        <div><strong>Rust / WASM</strong><small>Computation engine</small></div>
        <div><strong>Node.js</strong><small>Existing API</small></div>
        <div><strong>Ruby / Jekyll</strong><small>Website & docs</small></div>
      </div>
      <div class="connection"><span class="status-dot"></span><span>${apiStatus}</span></div>
      <p class="migration-note">Architecture preview only — existing dashboard features have not been migrated yet.</p>
    </section>
  </main>
`;