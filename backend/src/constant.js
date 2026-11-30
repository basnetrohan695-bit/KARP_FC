import "dotenv/config"

export const port = process.env.PORT || 8000
export const dbUrl = process.env.DB_URL || "mongodb://127.0.0.1:27017/karpfc"
export const clientUrl = process.env.CLIENT_URL || "http://localhost:5173"
export const secretKey = process.env.JWT_SECRET

// no fallback secret on purpose. copy .env.example to .env and fill it in
if (!secretKey) {
    console.error("JWT_SECRET is missing. Copy .env.example to .env and set JWT_SECRET.")
    process.exit(1)
}
