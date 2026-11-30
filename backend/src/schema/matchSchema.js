import { model, Schema } from "mongoose"

export const MATCH_STATUSES = ["upcoming", "live", "completed"]

let matchSchema = Schema({
    homeTeam: {
        type: String,
        required: [true, "home team is required."],
        trim: true,
    },
    awayTeam: {
        type: String,
        required: [true, "away team is required."],
        trim: true,
    },
    date: {
        type: Date,
        required: [true, "match date is required."],
    },
    venue: {
        type: String,
        trim: true,
    },
    competition: {
        type: String,
        trim: true,
    },
    homeScore: { type: Number, default: 0, min: 0 },
    awayScore: { type: Number, default: 0, min: 0 },
    status: {
        type: String,
        enum: MATCH_STATUSES,
        default: "upcoming",
    },
}, { timestamps: true })

let Match = model("Match", matchSchema)
export default Match
