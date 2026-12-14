
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Student Management System API is Running!");
});

// Check API and database connection
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.json({
            status: "OK",
            message: "Database connected successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all students and search students
app.get("/api/students", async (req, res) => {
    try {
        const search = `%${req.query.search || ""}%`;

        const [students] = await db.execute(
            `SELECT * FROM students
             WHERE name LIKE ?
             OR email LIKE ?
             OR course LIKE ?
             OR CAST(id AS CHAR) LIKE ?
             ORDER BY id DESC`,
            [search, search, search, search]
        );

        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get student by ID
app.get("/api/students/:id", async (req, res) => {
    try {
        const [students] = await db.execute(
            "SELECT * FROM students WHERE id = ?",
            [req.params.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(students[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add student
app.post("/api/students", async (req, res) => {
    try {
        const { name, email, phone, course, year } = req.body;

        if (!name || !email || !course || !year) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO students
            (name, email, phone, course, year)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone || "", course, year]
        );

        res.status(201).json({
            message: "Student added successfully",
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update student
app.put("/api/students/:id", async (req, res) => {
    try {
        const { name, email, phone, course, year } = req.body;

        const [result] = await db.execute(
            `UPDATE students
             SET name = ?, email = ?, phone = ?,
             course = ?, year = ?
             WHERE id = ?`,
            [name, email, phone || "", course, year, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const [result] = await db.execute(
            "DELETE FROM students WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("Student Management API is ready!");
});
