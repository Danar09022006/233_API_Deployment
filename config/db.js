const { sequelize } = require("../models");

let connectionPromise = null;

async function connectDatabase() {
    if (!connectionPromise) {
        connectionPromise = (async () => {
            await sequelize.authenticate();
            await sequelize.sync();
            console.log("Koneksi database berhasil");
        })().catch((error) => {
            connectionPromise = null;
            throw error;
        });
    }
    return connectionPromise;
}

module.exports = { sequelize, connectDatabase };
