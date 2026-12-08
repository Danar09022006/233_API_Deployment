const fs = require("fs");
const path = require("path");
const { sequelize } = require("../config/db");
const { DataTypes } = require("sequelize");

const db = {};
const pg = require("pg");

let sequelize;
if (config.use_env_variable) {
  const connectionString = process.env[config.use_env_variable];
  const url = new URL(connectionString);
  url.searchParams.delete("sslmode");
  sequelize = new Sequelize(url.toString(), {
    ...config,
    dialect: "postgres",
    dialectModule: pg,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  });
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, {
    ...config,
    dialect: "postgres",
    dialectModule: pg,
  });
}

fs.readdirSync(__dirname)
  .filter((file) => file !== "index.js" && file.endsWith(".js"))
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(sequelize, DataTypes);
    db[model.name] = model;
  });

db.sequelize = sequelize;
db.Sequelize = require("sequelize");

module.exports = db;
