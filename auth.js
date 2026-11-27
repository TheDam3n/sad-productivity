const ALLOWED_EMAIL_FALLBACK = "ndamenikbusiness@gmail.com";
const PRODUCTION_ORIGIN = "https://sad-productivity.vercel.app";

const authRoot = document.querySelector("#auth-root");
const appShell = document.querySelector(".app-shell");

function showAuth(content, tone = "") {
  appShell.hidden = true;
  authRoot.hidden = false;
  authRoot.innerHTML = `<main class="auth-screen"><section class="auth-card ${tone}">
    <img src="/assets/sad-mark.svg" alt="S.A.D sad face" class="auth-logo">
    <p class="eyebrow">Speed · Aggression · Diligence</p>
    ${content}
  </section></main>`;
}

function showApp(user, supabase, { demo = false } = {}) {
  window.sadAuth = {
    user,
    supabase,
    isDemo: demo,
    async signOut() {
      if (supabase) await supabase.auth.signOut();
      location.replace("/");
    }
  };
  authRoot.hidden = true;
  appShell.hidden = false;
  appShell.classList.toggle("demo-mode", demo);
  const demoBanner = document.querySelector("#demo-banner");
  if (demoBanner) demoBanner.hidden = !demo;
  const workspaceLabel = document.querySelector(".desktop-nav-account small");
  if (workspaceLabel) workspaceLabel.textContent = demo ? "Demo workspace" : "Private workspace";
  import("./client.js?v=8");
}

function showDemoApp() {
  showApp({ id: "demo-user", email: "demo@sad-productivity.app" }, null, { demo: true });
}

function errorView(message) {
  showAuth(`<h1>Access paused.</h1><p>${message}</p><button class="primary-button" id="retry-auth">Try again</button>`, "auth-error");
  document.querySelector("#retry-auth")?.addEventListener("click", () => location.reload());
}

async function boot() {
  if (location.pathname.replace(/\/$/, "") === "/demo") {
    showDemoApp();
    return;
  }

  showAuth('<div class="auth-loader" aria-label="Checking sign-in"></div><p>Checking your private workspace…</p>');

  let config;
  try {
    const response = await fetch("/api/auth-config", { cache: "no-store" });
    if (!response.ok) throw new Error("Authentication configuration is unavailable.");
    config = await response.json();
  } catch (error) {
    errorView(error.message);
    return;
  }

  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    errorView("Supabase has not been connected to this deployment yet.");
    return;
  }

  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const allowedEmail = String(config.allowedEmail || ALLOWED_EMAIL_FALLBACK).trim().toLowerCase();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    errorView(error.message);
    return;
  }

  const user = data.session?.user;
  if (user && String(user.email).toLowerCase() === allowedEmail) {
    showApp(user, supabase);
    return;
  }

  if (user) {
    await supabase.auth.signOut();
    showAuth(`<h1>This S.A.D is private.</h1><p><strong>${user.email}</strong> is not approved for this workspace.</p><button class="primary-button" id="google-login">Use the approved account</button>`, "auth-error");
  } else {
    showAuth(`<h1>Run the day.</h1><p>Your private operating system for focused work, training, reading, and routines.</p><button class="google-button" id="google-login"><span class="google-mark">G</span> Continue with Google</button><a class="demo-link" href="/demo">Try the interactive demo</a><small>Owner login is restricted to ${ALLOWED_EMAIL_FALLBACK}.</small>`);
  }

  document.querySelector("#google-login")?.addEventListener("click", async () => {
    const button = document.querySelector("#google-login");
    button.disabled = true;
    button.textContent = "Opening Google…";
    const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
    const redirectTo = `${isLocal ? location.origin : PRODUCTION_ORIGIN}/`;
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, queryParams: { prompt: "select_account" } }
    });
    if (signInError) errorView(signInError.message);
  });
}

boot().catch(error => errorView(error.message || "Unable to start authentication."));
