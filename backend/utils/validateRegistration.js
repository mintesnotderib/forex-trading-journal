
const validateRegistration = ({ name, email, password, file }) => {
  // Check required fields
  if (!name || !email || !password) {
    return "Name, email, and password are required.";
  }

  // Check name
  if (name.trim().length < 2 || name.trim().length > 60) {
    return "Name must be between 2 and 60 characters.";
  }

  // Check email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return "Please enter a valid email address.";
  }

  // Check password length
  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  // Require profile picture
  if (!file) {
    return "Profile picture is required.";
  }

  return null;
};

export default validateRegistration;
