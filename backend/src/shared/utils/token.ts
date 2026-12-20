import { SignJWT, jwtVerify } from "jose";
import { createHash } from "node:crypto";

export const generateAccessToken = async (
    userId: string,
    role: string
): Promise<string> => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is not configured");
    }

    const secretKey = new TextEncoder().encode(
        secret,
    )
    const alg = 'HS256'

    const jwt = await new SignJWT({
        role,
        tokenType: "access"
    }).setProtectedHeader({ alg })
        .setSubject(userId)
        .setIssuedAt()
        .setIssuer('BusinessFlow')
        .setAudience('BusinessFlow-API')
        .setExpirationTime('15m')
        .sign(secretKey)

    return jwt
}


export const generateRefreshToken = async (
    userId: string
): Promise<string> => {
    const secret = process.env.JWT_REFRESH_SECRET
    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is not configured")
    }
    const secretKey = new TextEncoder().encode(
        secret,
    )
    const alg = 'HS256'

    const jwt = await new SignJWT({ tokenType: "refresh" })
        .setProtectedHeader({ alg })
        .setSubject(userId)
        .setIssuedAt()
        .setIssuer('BusinessFlow')
        .setAudience('BusinessFlow-API')
        .setExpirationTime('7d')
        .sign(secretKey)

    return jwt


}

export const hashRefreshToken = (token: string): string => {
    return createHash("sha256")
        .update(token)
        .digest("hex")
}

export const verifyAccessToken = async (token: string) => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is not configured");
    }
    const secretKey = new TextEncoder().encode(
        secret,
    )
    const { payload } = await jwtVerify(token, secretKey, {
        algorithms: ["HS256"],
        issuer: "BusinessFlow",
        audience: "BusinessFlow-API"
    })
    if (
        payload.tokenType !== "access" ||
        !payload.sub ||
        typeof payload.role !== "string"
    ) {
        throw new Error("Invalid access token");
    }

    return {
        userId: payload.sub,
        role: payload.role,
    };
}


export const verifyRefreshToken = async (token: string) => {
    const secret = process.env.JWT_REFRESH_SECRET;

    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is not configured");
    }

    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey, {
        algorithms: ["HS256"],
        issuer: "BusinessFlow",
        audience: "BusinessFlow-API",
    });

    if (
        payload.tokenType !== "refresh" ||
        !payload.sub
    ) {
        throw new Error("Invalid refresh token");
    }

    return {
        userId: payload.sub,
    };
};
