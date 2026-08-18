const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/database");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

// ===============================
// FRONTEND ROUTES
// ===============================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/index.html"
        )
    );
});

app.get("/login", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/login.html"
        )
    );
});

app.get("/login.html", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/login.html"
        )
    );
});

app.get("/signup", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/signup.html"
        )
    );
});

app.get("/signup.html", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/signup.html"
        )
    );
});

app.get("/shared", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/shared.html"
        )
    );
});

app.get("/shared.html", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "../frontend/html/shared.html"
        )
    );
});

// ===============================
// HEALTH CHECK
// ===============================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Todo Management API is running"
    });
});

// ===============================
// API ROUTES
// ===============================

// Authentication
app.use(
    "/api/auth",
    require("./routes/authRoutes")
);

// Todo Lists
app.use(
    "/api/lists",
    require("./routes/listRoutes")
);

// Todo Items
app.use(
    "/api/todos",
    require("./routes/todoRoutes")
);

// Public / Shared Access
app.use(
    "/api/share",
    require("./routes/shareRoutes")
);

// ===============================
// 404 HANDLER
// ===============================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// ===============================
// ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// ===============================
// DATABASE + SERVER
// ===============================

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(
                `Server running on http://localhost:${PORT}`
            );
        });
    })
    .catch((error) => {
        console.error(
            "Server could not start:",
            error.message
        );

        process.exit(1);
    });