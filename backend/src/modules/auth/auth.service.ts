import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../shared/database/prisma.js";
import { getSessionExpiry } from "../../shared/utils/session.js";
import { hashPassword, verifyPassword } from "../../shared/utils/password.js";
import { generateAccessToken, generateRefreshToken, hashRefreshToken, verifyRefreshToken } from "../../shared/utils/token.js";
import { AppError } from "../../shared/utils/app-error.js";


export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {

  const emailExist = await prisma.user.findUnique({ where: { email } })

  if (emailExist) {
    throw new AppError(409, "Email already registered")
  }

  const hashedPassword = await hashPassword(password)
  const { refreshExpiresAt, sessionExpiresAt } = getSessionExpiry();

  try {
    const result = await prisma.$transaction(async (tx) => {

      const newUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: {
            connect: {
              name: "USER"
            }
          }
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: {
            select: {
              name: true
            }
          },
        },
      });

      const accessToken = await generateAccessToken(newUser.id, newUser.role.name)
      const refreshToken = await generateRefreshToken(newUser.id)

      // hashed token stored on the db
      const hashedToken = hashRefreshToken(refreshToken)
      await tx.refreshToken.create({
        data: {
          userId: newUser.id,
          tokenHash: hashedToken,
          expiresAt: refreshExpiresAt,
          sessionExpiresAt
        }
      })

      return {
        ...newUser,
        role: newUser.role.name,
        tokens: { accessToken, refreshToken }
      };
    });

    return result
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "Email already registered");
    }

    throw error;
  }

};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      role: {
        select: {
          name: true
        }
      }
    }
  })
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isValidPassword = await verifyPassword(user.password, password)
  if (!isValidPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const accessToken = await generateAccessToken(user.id, user.role.name)
  const refreshToken = await generateRefreshToken(user.id)

  // hashed token stored on the db
  const hashedToken = hashRefreshToken(refreshToken)
  const { refreshExpiresAt, sessionExpiresAt } = getSessionExpiry();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashedToken,
      expiresAt: refreshExpiresAt,
      sessionExpiresAt
    }
  })

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    tokens: { accessToken, refreshToken }
  }
}


export const refreshUserToken = async (refreshToken: string) => {
  // 1. Verify refresh JWT
  const { userId } = await verifyRefreshToken(refreshToken);

  // 2. Hash the presented refresh token
  const tokenHash = hashRefreshToken(refreshToken);

  // 3. Find its database session
  const existingToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
  });

  if (!existingToken || existingToken.userId !== userId) {
    throw new AppError(401, "Invalid refresh token");
  }

  // 4. Check session status and expiry
  const now = new Date();

  if (
    existingToken.revokedAt ||
    existingToken.expiresAt <= now ||
    existingToken.sessionExpiresAt <= now
  ) {
    throw new AppError(401, "Refresh session expired or revoked");
  }

  // 5. Get current user and role
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: {
        select: {
          name: true
        }
      },
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  // 6. Generate replacement tokens
  const newAccessToken = await generateAccessToken(user.id, user.role.name);
  const newRefreshToken = await generateRefreshToken(user.id);

  const newTokenHash = hashRefreshToken(newRefreshToken);

  const newRefreshExpiresAt = new Date(
    Math.min(
      now.getTime() + 7 * 24 * 60 * 60 * 1000,
      existingToken.sessionExpiresAt.getTime()
    )
  );

  // 7. Rotate tokens atomically
  await prisma.$transaction(async (tx) => {
    const updated = await tx.refreshToken.updateMany({
      where: {
        id: existingToken.id,
        revokedAt: null,
      },
      data: {
        revokedAt: now,
      },
    });

    if (updated.count !== 1) {
      throw new AppError(401, "Refresh token already used");
    }

    await tx.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: newTokenHash,
        expiresAt: newRefreshExpiresAt,
        sessionExpiresAt: existingToken.sessionExpiresAt,
      },
    });
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};


export const logoutUser = async (refreshToken: string) => {
  const { userId } = await verifyRefreshToken(refreshToken)
  const tokenHash = hashRefreshToken(refreshToken)

  const existingToken = await prisma.refreshToken.findUnique({ where: { tokenHash } })
  if (!existingToken || existingToken.userId !== userId) {
    throw new AppError(401, "Invalid refresh token")
  }

  const now = new Date()
  if (existingToken.revokedAt ||
    existingToken.expiresAt <= now ||
    existingToken.sessionExpiresAt <= now) {
    throw new AppError(401, "Refresh session expired or revoked")
  }

  await prisma.refreshToken.update({
    where: {
      id: existingToken.id,
    },
    data: {
      revokedAt: now
    }
  })


}


export const countUsersByRole = async (roleId: string) => {
  return prisma.user.count({
    where: {
      roleId
    }
  })
}