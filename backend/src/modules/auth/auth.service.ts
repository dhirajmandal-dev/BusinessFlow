import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../shared/database/prisma.js";
import { hashPassword } from "../../shared/utils/password.js";

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {

  const emailExist = await prisma.user.findUnique({ where: {email} })
  if (emailExist) {
    throw new Error("Email already registered")
  }
  const hashedPassword = await hashPassword(password)

  try {
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return newUser;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("Email already registered");
    }

    throw error;
  }
};
