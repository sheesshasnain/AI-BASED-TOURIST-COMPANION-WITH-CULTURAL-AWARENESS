const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

const storagePath = process.env.DB_STORAGE || path.join(__dirname, "..", "..", "database", "database.sqlite");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: storagePath,
  logging: false,
});

const User = require("../models/User")(sequelize, DataTypes);
const OTP = require("../models/OTP")(sequelize, DataTypes);
const Landmark = require("../models/Landmark")(sequelize, DataTypes);
const History = require("../models/History")(sequelize, DataTypes);

User.hasMany(OTP, { foreignKey: "user_id", onDelete: "CASCADE" });
OTP.belongsTo(User, { foreignKey: "user_id" });

User.hasMany(History, { foreignKey: "user_id", onDelete: "CASCADE" });
History.belongsTo(User, { foreignKey: "user_id" });

Landmark.hasMany(History, { foreignKey: "landmark_id", onDelete: "CASCADE" });
History.belongsTo(Landmark, { foreignKey: "landmark_id" });

module.exports = {
  sequelize,
  Sequelize,
  User,
  OTP,
  Landmark,
  History,
};
