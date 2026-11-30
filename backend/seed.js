// npm run seed
// adds the admin account plus demo merchandise, matches and news.
// safe to run again: anything that already exists is skipped, nothing is duplicated.

import "dotenv/config"
import bcrypt from "bcrypt"
import mongoose from "mongoose"
import connectToDb from "./src/connectToDb.js"
import User from "./src/schema/userSchema.js"
import Product from "./src/schema/productSchema.js"
import Player from "./src/schema/playerSchema.js"
import Match from "./src/schema/matchSchema.js"
import News from "./src/schema/newsSchema.js"

// images: put a file with the same name in frontend/public/images/... and it shows up.
// until then the website shows a grey placeholder.
const products = [
    { name: "KARP FC Home Jersey", price: 3500, quantity: 40, category: "Jerseys", image: "/images/merch/home-jersey.jpg", description: "Navy home shirt with orange trim. Breathable fabric, club crest on the chest." },
    { name: "KARP FC Away Jersey", price: 3500, quantity: 35, category: "Jerseys", image: "/images/merch/away-jersey.jpg", description: "Off-white away shirt with navy and orange details." },
    { name: "KARP FC Training Shirt", price: 2200, quantity: 50, category: "Training", image: "/images/merch/training-shirt.jpg", description: "Light training top for warm-ups and weekend games." },
    { name: "KARP FC Scarf", price: 1200, quantity: 60, category: "Accessories", image: "/images/merch/scarf.jpg", description: "Knitted navy and orange scarf for match days." },
    { name: "KARP FC Cap", price: 900, quantity: 45, category: "Accessories", image: "/images/merch/cap.jpg", description: "Adjustable cotton cap with embroidered KARP FC badge." },
    { name: "KARP FC Water Bottle", price: 700, quantity: 0, category: "Accessories", image: "/images/merch/bottle.jpg", description: "750 ml sports bottle. Sold out for now." },
]

// PLAYERS: no fake players are added. add your friends here with their real details, then run npm run seed again.
// (or add them from the admin dashboard, Players page)
const players = [
    // { name: "Full Name", shirtNumber: 10, position: "Midfielder", nationality: "Nepali", dateOfBirth: "2004-05-20", bio: "Short bio.", image: "/images/players/player10.jpg" },
]

// dates are worked out from today, so the demo fixtures are always in the future
const daysFromNow = (days, hour = 15) => {
    const d = new Date()
    d.setDate(d.getDate() + days)
    d.setHours(hour, 0, 0, 0)
    return d
}

const matches = [
    { homeTeam: "KARP FC", awayTeam: "Demo Rovers", date: daysFromNow(-7), venue: "KARP Ground (demo)", competition: "Demo League", homeScore: 3, awayScore: 1, status: "completed" },
    { homeTeam: "Demo United", awayTeam: "KARP FC", date: daysFromNow(-14), venue: "Demo Stadium", competition: "Demo League", homeScore: 2, awayScore: 2, status: "completed" },
    { homeTeam: "KARP FC", awayTeam: "Demo Athletic", date: daysFromNow(5), venue: "KARP Ground (demo)", competition: "Demo League", status: "upcoming" },
    { homeTeam: "Demo Town", awayTeam: "KARP FC", date: daysFromNow(12), venue: "Demo Town Field", competition: "Demo Cup", status: "upcoming" },
    { homeTeam: "KARP FC", awayTeam: "Demo United", date: daysFromNow(19), venue: "KARP Ground (demo)", competition: "Demo League", status: "upcoming" },
]

const news = [
    {
        title: "Demo article: KARP FC open the season with a win",
        summary: "A three-goal performance gave the club a perfect start. This is demo content.",
        content: "This is a demo article. Replace it from the admin dashboard (News page).\n\nWrite the match report here. A blank line starts a new paragraph.",
        image: "/images/news/season-opener.jpg",
        category: "Match Report",
        publishedAt: daysFromNow(-6),
    },
    {
        title: "Demo article: New home shirt now in the club shop",
        summary: "The navy and orange home jersey is available with cash on delivery. This is demo content.",
        content: "This is a demo article about merchandise. Edit or delete it from the admin dashboard.",
        image: "/images/news/new-shirt.jpg",
        category: "Club News",
        publishedAt: daysFromNow(-10),
    },
    {
        title: "Demo article: Training update before the next fixture",
        summary: "The squad is preparing for the next home match. This is demo content.",
        content: "This is a demo article. Replace it with real club news.",
        image: "/images/news/training.jpg",
        category: "Club News",
        publishedAt: daysFromNow(-3),
    },
]

// create the record only if nothing matches `where`
const addIfMissing = async (Model, where, data) => {
    if (await Model.exists(where)) return false
    await Model.create(data)
    return true
}

const addAll = async (Model, list, whereFor, label) => {
    let added = 0
    for (const item of list) {
        if (await addIfMissing(Model, whereFor(item), item)) added++
    }
    console.log(`${label}: ${added} added, ${list.length - added} already there`)
}

await connectToDb()

// the admin login comes from .env, there is no built-in password
const email = String(process.env.ADMIN_EMAIL || "").toLowerCase().trim()
const password = process.env.ADMIN_PASSWORD
if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.")
    process.exit(1)
}

if (!(await User.exists({ email }))) {
    await User.create({ name: "KARP FC Admin", email, password: await bcrypt.hash(password, 10), role: "admin" })
    console.log(`admin created: ${email}`)
} else {
    console.log("admin already exists")
}

await addAll(Product, products, (p) => ({ name: p.name }), "products")
await addAll(Player, players, (p) => ({ name: p.name }), "players")
await addAll(Match, matches, (m) => ({ homeTeam: m.homeTeam, awayTeam: m.awayTeam, competition: m.competition }), "matches")
await addAll(News, news, (n) => ({ title: n.title }), "news")

await mongoose.disconnect()
