import { model, Schema } from "mongoose"

let newsSchema = Schema({
    title: {
        type: String,
        required: [true, "title is required."],
        trim: true,
    },
    summary: {
        type: String,
        required: [true, "summary is required."],
        trim: true,
    },
    content: {
        type: String,
        required: [true, "article content is required."],
        trim: true,
    },
    image: {
        type: String, // path like /images/news/derby-win.jpg
        trim: true,
    },
    category: {
        type: String,
        trim: true,
        default: "Club News",
    },
    publishedAt: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: true })

let News = model("News", newsSchema)
export default News
