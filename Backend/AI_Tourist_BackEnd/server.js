require("dotenv").config();
const app = require("./app");
const db = require("./src/config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await db.sequelize.sync();
    console.log("✅ Database synced successfully.");

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`❌ Port ${PORT} is already in use. Stop the process using it or change PORT.`);
      } else {
        console.error("❌ Server listen error:", err);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("❌ Server startup error:", error);
    process.exit(1);
  }
}

startServer();
