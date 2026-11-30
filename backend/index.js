// make express application
// attach port to it

import express, { json } from "express";
import cors from "cors";
import mongoose from "mongoose";
import { port, clientUrl } from "./src/constant.js";
import connectToDb from "./src/connectToDb.js";
import authRoute from "./src/routes/authRoute.js";
import productRoute from "./src/routes/productRoute.js";
import userRoute from "./src/routes/userRoute.js";
import orderRoute from "./src/routes/orderRoute.js";
import crudRoute from "./src/routes/crudRoute.js";
import Player from "./src/schema/playerSchema.js";
import Match from "./src/schema/matchSchema.js";
import News from "./src/schema/newsSchema.js";

let app = express()
app.set("trust proxy", 1)

const allowedOrigins = clientUrl.split(",").map((s) => s.trim()).filter(Boolean)
app.use(cors({
    origin: allowedOrigins.includes("*")
        ? true
        : (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
})) // only the frontend is allowed to call the api from a browser
app.use(json()) //this step makes the backend capable of understanding json language

app.get("/", (req, res) => {
    res.json({ success: true, message: "api is running" })
})
app.get("/health", async (req, res) => {
    await connectToDb().catch(() => {})
    const dbConnected = mongoose.connection.readyState === 1
    res.status(dbConnected ? 200 : 503).json({
        success: dbConnected,
        status: dbConnected ? "ok" : "degraded",
        db: dbConnected ? "connected" : "disconnected",
    })
})

app.use(async (req, res, next) => {
    await connectToDb()
    next()
})

app.use("/auth", authRoute)
app.use("/product", productRoute)
app.use("/user", userRoute)
app.use("/order", orderRoute)

// club content. all three use the same crud routes
app.use("/player", crudRoute(Player, { sortField: "shirtNumber", order: 1, filters: ["position"] }))
app.use("/match", crudRoute(Match, { sortField: "date", order: 1, filters: ["status"] }))
app.use("/news", crudRoute(News, { sortField: "publishedAt", order: -1, filters: ["category"] }))

// unknown url
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found." })
})

// every error thrown in a route ends up here (express 5 forwards async errors automatically)
app.use((error, req, res, next) => {
    let status = error.status || 500
    let message = error.message

    if (error.name === "ValidationError") status = 400
    if (error.name === "CastError") {
        status = 400
        message = "Invalid id."
    }
    if (error.code === 11000) {
        status = 400
        message = `${Object.keys(error.keyValue || {})[0] || "value"} already exists.`
    }

    if (status === 500) {
        console.error(error)
        message = "Something went wrong on the server."
    }

    res.status(status).json({ success: false, message: message })
})

// on your computer we start the server ourselves.
// on Vercel (VERCEL is set automatically) Vercel runs the exported app, so we must not call listen
if (!process.env.VERCEL) {
    await connectToDb()
    app.listen(port, () => {
        console.log(`application is listening at port ${port}`)
    })
}

export default app
