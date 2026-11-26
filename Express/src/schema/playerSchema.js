import { model, Schema } from "mongoose"

export const POSITIONS = ["Goalkeeper", "Defender", "Midfielder", "Forward"]

let playerSchema = Schema({
    name: {
        type: String,
        required: [true, "name is required."],
        trim: true,
    },
    shirtNumber: {
        type: Number,
        required: [true, "shirt number is required."],
        min: [1, "shirt number must be 1 or more."],
        unique: true,
    },
    position: {
        type: String,
        enum: POSITIONS,
        required: [true, "position is required."],
    },
    nationality: {
        type: String,
        trim: true,
        default: "Nepali",
    },
    dateOfBirth: {
        type: Date,
    },
    bio: {
        type: String,
        trim: true,
    },
    image: {
        type: String, // path like /images/players/player10.jpg
        trim: true,
    },
    // optional stats
    appearances: { type: Number, default: 0, min: 0 },
    goals: { type: Number, default: 0, min: 0 },
    assists: { type: Number, default: 0, min: 0 },
}, { timestamps: true })

let Player = model("Player", playerSchema)
export default Player
