import { prisma } from "../../shared/database/prisma.js";

export const getAllPermissions = async () => {
  const permissions = await prisma.permission.findMany({
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      key: true,
      name: true,
      description: true,
    },
  });

  return permissions;
};