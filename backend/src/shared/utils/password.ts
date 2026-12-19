import argon2 from 'argon2'

export const hashPassword = async (
    password: string
): Promise<string> => {
    return await argon2.hash(password)
}

export const verifyPassword = async (
    hashPassword: string,
    plainPassword: string
): Promise<boolean> => {
    return await argon2.verify(hashPassword, plainPassword)
}

/**
 * Understand the code
- argon2: Imports the Argon2 library.
- hashPassword: Our reusable function.
- password: string: Accepts the original password.
- Promise<string>: Hashing is asynchronous and returns a string.
- argon2.hash(password): Generates the password hash using Argon2id by default.
 */