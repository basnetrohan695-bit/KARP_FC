import { spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"

const rootDir = path.resolve(import.meta.dirname ?? new URL(".", import.meta.url).pathname)
const backendDir = path.join(rootDir, "backend")
const frontendDir = path.join(rootDir, "frontend")
const envPath = path.join(backendDir, ".env")
const envExamplePath = path.join(backendDir, ".env.example")

const runSync = (cmd, args, cwd) => {
  const res = spawnSync(cmd, args, { cwd, stdio: "inherit" })
  if (res.status !== 0) process.exit(res.status ?? 1)
}

const ensureEnvFile = () => {
  if (fs.existsSync(envPath)) return
  const jwtSecret = crypto.randomBytes(32).toString("hex")
  const adminPassword = `Karp-${crypto.randomBytes(4).toString("hex")}-Admin`
  let content = fs.readFileSync(envExamplePath, "utf8")
  content = content.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${jwtSecret}`)
  content = content.replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${adminPassword}`)
  fs.writeFileSync(envPath, content, "utf8")
  console.log(`[setup] Created backend/.env  ADMIN_PASSWORD=${adminPassword}`)
}

const ensureDeps = (dir, label) => {
  if (fs.existsSync(path.join(dir, "node_modules"))) return
  console.log(`[setup] Installing ${label} dependencies...`)
  const hasLock = fs.existsSync(path.join(dir, "package-lock.json"))
  runSync("npm", [hasLock ? "ci" : "install"], dir)
}

const canConnectTcp = (host, port) =>
  new Promise((resolve) => {
    const s = net.createConnection({ host, port })
    s.setTimeout(1500)
    s.once("connect", () => { s.destroy(); resolve(true) })
    s.once("timeout", () => { s.destroy(); resolve(false) })
    s.once("error", () => { s.destroy(); resolve(false) })
  })

const ensureMongo = async () => {
  if (await canConnectTcp("127.0.0.1", 27017)) return
  if (process.platform === "darwin") {
    spawnSync("brew", ["services", "start", "mongodb-community"], { stdio: "inherit" })
    for (let i = 0; i < 15; i++) {
      await new Promise((r) => setTimeout(r, 1000))
      if (await canConnectTcp("127.0.0.1", 27017)) return
    }
  }
  console.error("[error] MongoDB is not reachable on 127.0.0.1:27017. Start MongoDB first.")
  process.exit(1)
}

const waitForHttp = async (url, label, timeoutMs = 30000) => {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try { if ((await fetch(url)).ok) return true } catch { /* keep polling */ }
    await new Promise((r) => setTimeout(r, 500))
  }
  console.error(`[error] Timed out waiting for ${label} at ${url}`)
  return false
}

const prefixStream = (stream, label) => {
  let buf = ""
  stream.on("data", (chunk) => {
    buf += chunk.toString()
    const lines = buf.split(/\r?\n/)
    buf = lines.pop() ?? ""
    for (const line of lines) if (line.length) console.log(`[${label}] ${line}`)
  })
}

ensureEnvFile()
ensureDeps(backendDir, "backend")
ensureDeps(frontendDir, "frontend")
await ensureMongo()

console.log("[setup] Seeding database...")
runSync("npm", ["run", "seed"], backendDir)

const children = []
const shutdown = () => children.forEach((c) => { if (c.exitCode === null) c.kill() })
process.on("SIGINT", () => { shutdown(); process.exit(0) })
process.on("SIGTERM", () => { shutdown(); process.exit(0) })

const start = (label, cmd, args, cwd) => {
  const child = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"] })
  prefixStream(child.stdout, label)
  prefixStream(child.stderr, label)
  child.on("exit", (code) => { if (code !== 0 && code !== null) { console.error(`[${label}] exited ${code}`); shutdown(); process.exit(code) } })
  children.push(child)
}

start("api", "npm", ["run", "dev"], backendDir)
start("web", "npm", ["run", "dev", "--", "--host", "127.0.0.1", "--port", "5173"], frontendDir)

const [apiOk, webOk] = await Promise.all([
  waitForHttp("http://127.0.0.1:8000/health", "API"),
  waitForHttp("http://127.0.0.1:5173/", "Frontend"),
])

if (!apiOk || !webOk) { shutdown(); process.exit(1) }

console.log("\nKARP FC is ready:")
console.log("  Website : http://localhost:5173")
console.log("  API     : http://localhost:8000\n")

