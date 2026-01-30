const dotenv = require("dotenv");
dotenv.config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/launchpath";

async function start() {
  try {
    await connectDB(MONGO_URI);
    app.listen(PORT, () => {
      console.log(`[Server] LaunchPath backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[Server] Failed to start server:", err.message);
    process.exit(1);
  }
}

start();


