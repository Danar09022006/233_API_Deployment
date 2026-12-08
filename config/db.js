require("dotenv").config();
const { Sequelize } = require("sequelize");
const configs = require("./config");
const environment = process.env.NODE_ENV || "development";
const config = configs[environment] || configs.development;

let sequelize;

if (config.use_env_variable) {
    const connectionString = process.env[config.use_env_variable];
    if (!connectionString) {
        throw new Error(`Environment variable ${config.use_env_variable} belum disetel`);
    }

    sequelize = new Sequelize(connectionString, {
        dialect: "postgres",
        logging: false,
        dialectOptions: config.dialectOptions || {},
    });
} else {
    sequelize = new Sequelize(
        config.database,
        config.username,
        config.password,
        {
            host: config.host,
            port: config.port,
            dialect: config.dialect,
            logging: false,
        }
    );
}

async function connectDatabase() {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Koneksi database berhasil");
}

module.exports = { sequelize, connectDatabase };