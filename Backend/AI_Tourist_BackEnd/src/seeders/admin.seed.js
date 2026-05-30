require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../config/db");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin@123";
const ADMIN_NAME = process.env.ADMIN_NAME || "Admin User";

const createAdminUser = async () => {
  try {
    await db.sequelize.sync();

    const existingAdmin = await db.User.findOne({ where: { email: ADMIN_EMAIL } });
    if (existingAdmin) {
      console.log(`Admin already exists with email: ${ADMIN_EMAIL}`);
      return process.exit(0);
    }

    const password_hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await db.User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password_hash,
      role: "admin",
      is_verified: true,
      blocked: false,
    });

    console.log(`Admin user created: ${ADMIN_EMAIL}`);
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin user:", error);
    process.exit(1);
  }
};

createAdminUser();
