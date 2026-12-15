
import bcrypt from "bcryptjs";

// Hash a user's password
export const hashPassword = async (password) => {
  const saltRounds = 12;

  const hashedPassword = await bcrypt.hash(
    password,
    saltRounds
  );

  return hashedPassword;
};

// Compare a password with its hash
export const comparePassword = async (
  enteredPassword,
  hashedPassword
) => {
  return await bcrypt.compare(
    enteredPassword,
    hashedPassword
  );
};
