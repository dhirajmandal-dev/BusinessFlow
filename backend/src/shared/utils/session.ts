const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_IN_MS = 30 * 24 * 60 * 60 * 1000;

export const getSessionExpiry = () => {
  const now = new Date();

  const sessionExpiresAt = new Date(
    now.getTime() + THIRTY_DAYS_IN_MS
  );

  const refreshExpiresAt = new Date(
    Math.min(
      now.getTime() + SEVEN_DAYS_IN_MS,
      sessionExpiresAt.getTime()
    )
  );

  return {
    refreshExpiresAt,
    sessionExpiresAt,
  };
};