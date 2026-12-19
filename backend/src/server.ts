import "dotenv/config"

import app from "./app.js";
import { prisma } from "./shared/database/prisma.js"

const PORT = 5000

const startServer = async () => {
    try {
        await prisma.$connect();
        console.log("Database connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
};

startServer();