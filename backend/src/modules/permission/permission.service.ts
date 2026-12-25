import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../shared/database/prisma.js";
import { AppError } from "../../shared/utils/app-error.js";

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

// Validate permission IDs using the caller's transaction.
export const validatePermissionIds = async (
  tx: Prisma.TransactionClient,
  permissionIds: string[]
): Promise<string[]> => {

  // Remove duplicate permission IDs.
  const uniquePermissionIds = [...new Set(permissionIds)];

  // Check whether all permission IDs exist.
  const permissionsCount = await tx.permission.count({
    where: {
      id: {
        in: uniquePermissionIds
      }
    }
  });

  if (permissionsCount !== uniquePermissionIds.length) {
    throw new AppError(
      404,
      "One or more permissions were not found"
    );
  }

  return uniquePermissionIds;
};