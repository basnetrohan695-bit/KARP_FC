import { spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"

const rootDir = path.resolve(import.meta.dirname, "..")
const expressDir = path.join(rootDir, "Express")
const frontendDir = path.join(rootDir, "integration", "Frontend")
const envPath = path.join(expressDir, ".env")
const envExamplePath = path.join(expressDir, ".env.example")

const runSync = (cmd, args, cwd) => {
  const res = spawnSync(cmd, args, { cwd, stdio: "inherit" })
  if (res.status !== 0) {
    process.exit(res.status ?? 1)
  }
}

const ensureEnvFile = () => {
  if (fs.existsSync(envPath)) return
  if (!fs.existsSync(envExamplePath)) {
    console.error("Missing Express/.env and Express/.env.example.")
    process.exit(1)
  }
  const jwtSecret = crypto.randomBytes(32).toString("hex")
  const adminPassword = `Karp-${crypto.randomBytes(4).toString("hex")}-Admin`
  let content = fs.readFileSync(envExamplePath, "utf8")
  content = content.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${jwtSecret}`)
  content = content.replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${adminPassword}`)
  fs.writeFileSync(envPath, content, "utf8")
  console.log(`[setup] Created Express/.env with generated JWT_SECRET and ADMIN_PASSWORD (${adminPassword})`)
}

const ensureDeps = (dir, label) => {
  if (fs.existsSync(path.join(dir, "node_modules"))) return
  console.log(`[setup] Installing ${label} dependencies...`)
  const hasLock = fs.existsSync(path.join(dir, "package-lock.json"))
  runSync("npm", [hasLock ? "ci" : "install"], dir)
}

const canConnectTcp = (host, port) =>
  new Promise((resolve) => {
    const socket = net.createConnection({ host, port })
    socket.setTimeout(1500)
    socket.once("connect", () => {
      socket.destroy()
      resolve(true)
    })
    socket.once("timeout", () => {
      socket.destroy()
      resolve(false)
    })
    socket.once("error", () => {
      socket.destroy()
      resolve(false)
    })
  })

const ensureMongo = async () => {
  const envRaw = fs.readFileSync(envPath, "utf8")
  const match = envRaw.match(/^DB_URL=(.+)$/m)
  const dbUrl = match ? match[1].trim() : "mongodb://127.0.0.1:27017/karpfc"
  if (!dbUrl.includes("127.0.0.1:27017") && !dbUrl.includes("localhost:27017")) return

  if (await canConnectTcp("127.0.0.1", 27017)) return

  if (process.platform === "darwin") {
    console.log("[setup] MongoDB not listening on 127.0.0.1:27017. Trying brew services start mongodb-community...")
    spawnSync("brew", ["services", "start", "mongodb-community"], { stdio: "inherit" })
    for (let i = 0; i < 15; i++) {
      await new Promise((r) => setTimeout(r, 1000))
      if (await canConnectTcp("127.0.0.1", 27017)) return
    }
  }

  console.error("[error] MongoDB is not reachable on 127.0.0.1:27017. Start MongoDB and try again.")
  process.exit(1)
}

const waitForHttp = async (url, label, timeoutMs = 30000) => {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // keep polling until ready
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  console.error(`[error] Timed out waiting for ${label} at ${url}`)
  return false
}

const prefixStream = (stream, label) => {
  let buffer = ""
  stream.on("data", (chunk) => {
    buffer += chunk.toString()
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ""
    for (const line of lines) {
      if (line.length > 0) console.log(`[${label}] ${line}`)
    }
  })
}

ensureEnvFile()
ensureDeps(expressDir, "Express")
ensureDeps(frontendDir, "Frontend")
await ensureMongo()

console.log("[setup] Seeding MongoDB (safe to re-run)...")
runSync("npm", ["run", "seed"], expressDir)

const children = []
const shutdown = (signal = "SIGTERM") => {
  for (const child of children) {
    if (child.exitCode === null) {
      child.kill(signal)
    }
  }
}

process.on("SIGINT", () => {
  shutdown("SIGINT")
  process.exit(0)
})
process.on("SIGTERM", () => {
  shutdown("SIGTERM")
  process.exit(0)
})

const startProcess = (label, cmd, args, cwd) => {
  const child = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"] })
  prefixStream(child.stdout, label)
  prefixStream(child.stderr, label)
  child.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${label}] exited with code ${code}`)
      shutdown("SIGTERM")
      process.exit(code)
    }
  })
  children.push(child)
  return child
}

startProcess("api", "npm", ["run", "dev"], expressDir)
startProcess("web", "npm", ["run", "dev", "--", "--host", "127.0.0.1", "--port", "5173"], frontendDir)

const [apiReady, webReady] = await Promise.all([
  waitForHttp("http://127.0.0.1:8000/health", "Backend API"),
  waitForHttp("http://127.0.0.1:5173/", "Frontend Vite"),
])

if (!apiReady || !webReady) {
  shutdown("SIGTERM")
  process.exit(1)
}

console.log("")
console.log("KARP FC localhost is ready:")
console.log("  Website : http://localhost:5173")
console.log("  API     : http://localhost:8000")
console.log("  Health  : http://localhost:8000/health")
console.log("")
