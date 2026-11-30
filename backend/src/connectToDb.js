import mongoose from "mongoose"
import { dbUrl } from "./constant.js"

// on Vercel the api runs as a function that sleeps and wakes up.
// we remember the connection so a running function reuses it instead of reconnecting on every request
let connecting = null

mongoose.connection.on("disconnected", () => {
    connecting = null
})

const connectToDb = async () => {
    if (!connecting) {
        connecting = mongoose
            .connect(dbUrl, { serverSelectionTimeoutMS: 8000 })
            .then(() => console.log("connected to database"))
            .catch((error) => {
                connecting = null // try again on the next request
                throw error
            })
    }
    await connecting
}

export default connectToDb
