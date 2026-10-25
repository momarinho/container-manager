import { chromium } from "../frontend/node_modules/playwright/index.mjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const SCREENSHOTS_DIR = path.join(ROOT_DIR, "assets", "screenshots");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:8082";
const USERNAME = process.env.ADMIN_USERNAME || "admin";
const PASSWORD = process.env.ADMIN_PASSWORD || "change_this_password_123";

async function main() {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }

  console.log(`🚀 Iniciando captura de screenshots via Playwright...`);
  console.log(`🌐 Frontend: ${FRONTEND_URL}`);

  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2, // HiDPI / Retina quality
  });

  const page = await context.newPage();

  // 1. Tela de Login
  console.log(`📸 Capturando: 01-login.png...`);
  await page.goto(`${FRONTEND_URL}/login`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "01-login.png") });

  // Preencher credenciais
  console.log(`🔑 Realizando login como '${USERNAME}'...`);
  const inputs = await page.locator("input").all();
  
  // No LoginScreen temos:
  // input 0: server URL (já preenchido ou vazio)
  // input 1: username (placeholder root_admin)
  // input 2: password (placeholder ••••••••••••)
  for (const input of inputs) {
    const placeholder = await input.getAttribute("placeholder");
    if (placeholder && placeholder.includes("root_admin")) {
      await input.fill(USERNAME);
    } else if (placeholder && placeholder.includes("••••")) {
      await input.fill(PASSWORD);
    }
  }

  // Clicar no botão de login
  const connectBtn = page.getByText("CONNECT_TO_INFRA");
  if (await connectBtn.isVisible()) {
    await connectBtn.click();
  } else {
    // Fallback: pressionar Enter no campo de senha
    await page.keyboard.press("Enter");
  }

  // Esperar redirecionamento para o dashboard
  console.log(`⏳ Aguardando carregamento do Dashboard...`);
  await page.waitForTimeout(3500);

  // 2. Dashboard Desktop
  console.log(`📸 Capturando: 02-dashboard.png...`);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "02-dashboard.png") });

  // 3. Versão Mobile do Dashboard
  console.log(`📸 Capturando: 02-dashboard-mobile.png...`);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "02-dashboard-mobile.png") });

  // Restaurar viewport desktop
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1000);

  // 4. Containers List
  console.log(`📸 Capturando: 03-containers-list.png...`);
  await page.goto(`${FRONTEND_URL}/search`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "03-containers-list.png") });

  // 5. Terminal Interativo
  console.log(`📸 Capturando: 04-terminal.png...`);
  await page.goto(`${FRONTEND_URL}/terminal`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "04-terminal.png") });

  // 6. Painel de Túnel (Tailscale)
  console.log(`📸 Capturando: 05-tailscale-tunnel.png...`);
  await page.goto(`${FRONTEND_URL}/tunnel`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "05-tailscale-tunnel.png") });

  // 7. Auditoria (Audit Logs)
  console.log(`📸 Capturando: 06-audit-logs.png...`);
  await page.goto(`${FRONTEND_URL}/audit`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "06-audit-logs.png") });

  await browser.close();
  console.log(`✅ Todas as capturas foram salvas com sucesso em: ${SCREENSHOTS_DIR}`);
}

main().catch((err) => {
  console.error("❌ Erro durante captura de screenshots:", err);
  process.exit(1);
});
