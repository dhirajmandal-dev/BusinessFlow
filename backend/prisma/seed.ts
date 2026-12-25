import { prisma } from "../src/shared/database/prisma.js";
import { permissions } from "../src/shared/constants/permissions.js";

const seedPermissions = async () => {
    try {
        // 1. Fetch existing permissions from PostgreSQL
        const dbPermission = await prisma.permission.findMany()

        // 2. Compare database permissions with backend catalog
        const expectedKeys = new Set<string>(
            permissions.map((permission) => permission.key)
        )

        const unexpectedPermissions = dbPermission.filter(
            ((permission) => !expectedKeys.has(permission.key))
        )

        if (unexpectedPermissions.length > 0) {
            console.warn("\nUnexpected permissions found in database:");

            unexpectedPermissions.forEach((permission) => {
                console.warn(`- ${permission.key}`);
            });
        }

        // 3. Insert missing permissions or update existing ones
        for (const permission of permissions) {
            await prisma.permission.upsert({
                where: {
                    key: permission.key
                },
                update: {
                    name: permission.name,
                    description: permission.description
                },
                create: {
                    key: permission.key,
                    name: permission.name,
                    description: permission.description
                }
            })
            console.log(`Processed permission: ${permission.key}`);
        }
        console.log("\nPermission seeding completed successfully.");
    } catch (error) {
    console.error("Permission seeding failed:", error);
     process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedPermissions();