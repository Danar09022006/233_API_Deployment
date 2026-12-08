const db = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = db.User;

async function register(req, res) {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ message: "Email dan password wajib diisi" });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const existingUser = await User.findOne({ where: { email: normalizedEmail } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar" });
        }

        const hashedPassword = await bcrypt.hash(String(password), 10);
        const user = await User.create({
            email: normalizedEmail,
            password: hashedPassword,
        });

        return res.status(201).json({
            message: "Registrasi berhasil",
            data: { id: user.id, email: user.email },
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ message: "Email dan password wajib diisi" });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ where: { email: normalizedEmail } });
        if (!user) {
            return res.status(401).json({ message: "Email atau password salah" });
        }

        const isMatch = await bcrypt.compare(String(password), user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Email atau password salah" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ message: "JWT_SECRET belum disetel pada server" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES || "1d" }
        );
        return res.status(200).json({ message: "Login berhasil", token });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports = { login, register };
