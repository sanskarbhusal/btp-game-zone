const validateUser = (email, password) => {
  const validEmail =
    typeof email === "string" &&
    email.trim().endsWith("@bajratechnologies.com");

  const validPassword =
    typeof password === "string" && password.trim().length >= 6;

  return validEmail && validPassword;
};

export default validateUser;
