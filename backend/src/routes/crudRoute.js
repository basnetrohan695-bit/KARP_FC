import { Router } from "express"
import { protect, adminOnly } from "../middleware/auth.js"

const fail = (message, status = 400) => Object.assign(new Error(message), { status })

// one set of routes for any model, so players, matches and news don't need three copies.
// anyone can read. only an admin can create, edit or delete.
//   sortField / order  -> how the list is sorted by default (1 = oldest first, -1 = newest first)
//   filters            -> query names that can filter the list, e.g. ?status=upcoming,live
const crudRoute = (Model, { sortField = "createdAt", order = 1, filters = [] } = {}) => {
    const route = Router()

    // GET /match?status=completed&order=desc&limit=5
    route.get("/", async (req, res) => {
        const filter = {}
        for (const name of filters) {
            if (req.query[name]) filter[name] = { $in: String(req.query[name]).split(",") }
        }
        const direction = req.query.order === "desc" ? -1 : req.query.order === "asc" ? 1 : order
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 100))

        const result = await Model.find(filter).sort({ [sortField]: direction, _id: direction }).limit(limit)
        res.status(200).json({ success: true, message: "Read successfully", result: result })
    })

    route.post("/", protect, adminOnly, async (req, res) => {
        const result = await Model.create(req.body)
        res.status(201).json({ success: true, message: "Created successfully", result: result })
    })

    route.get("/:id", async (req, res) => {
        const result = await Model.findById(req.params.id)
        if (!result) throw fail("Not found.", 404)
        res.status(200).json({ success: true, message: "Read successfully", result: result })
    })

    route.patch("/:id", protect, adminOnly, async (req, res) => {
        const result = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        if (!result) throw fail("Not found.", 404)
        res.status(200).json({ success: true, message: "Updated successfully", result: result })
    })

    route.delete("/:id", protect, adminOnly, async (req, res) => {
        const result = await Model.findByIdAndDelete(req.params.id)
        if (!result) throw fail("Not found.", 404)
        res.status(200).json({ success: true, message: "Deleted successfully", result: result })
    })

    return route
}

export default crudRoute
