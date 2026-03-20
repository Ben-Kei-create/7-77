import type { User } from "@/domain/models";

const USERNAME_MIN = 100000;
const USERNAME_RANGE = 900000;

export function buildUserId(nextUserSerial: number): string {
  return String(nextUserSerial).padStart(6, "0");
}

export function generateNumericIdentity(
  email: string,
  existingUsers: User[],
): Pick<User, "numericUsername" | "numericHandle" | "avatarSeed"> {
  const normalizedEmail = email.trim().toLowerCase();
  let value = 0;

  for (const character of normalizedEmail) {
    value = (value * 31 + character.charCodeAt(0)) % USERNAME_RANGE;
  }

  let numericUsername = String(USERNAME_MIN + value);
  let numericHandle = buildHandle(numericUsername);

  while (
    existingUsers.some(
      (user) =>
        user.numericUsername === numericUsername ||
        user.numericHandle === numericHandle,
    )
  ) {
    value = (value + 7777) % USERNAME_RANGE;
    numericUsername = String(USERNAME_MIN + value);
    numericHandle = buildHandle(numericUsername);
  }

  return {
    numericUsername,
    numericHandle,
    avatarSeed: numericUsername.slice(-2),
  };
}

function buildHandle(numericUsername: string): string {
  const padded = numericUsername.padStart(6, "0");
  return `${padded.slice(0, 3)}:${padded.slice(3)}`;
}
