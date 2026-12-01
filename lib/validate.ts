import { STAGES } from "@/lib/subjects";

export type SignupValues = {
  name: string;
  email: string;
  password: string;
  confirm: string;
  institution: string;
  stage: string;
};

export type FieldName = "name" | "email" | "password" | "confirm" | "stage" | "form";

export type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME = /^[\p{L}][\p{L} .'-]{1,79}$/u;

export function normalEmail(email: string) {
  return email.trim().toLowerCase();
}

export function validateSignup(values: SignupValues, emailTaken = false): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = "Enter the name you want on your study desk.";
  else if (!NAME.test(name)) errors.name = "Use at least 2 letters. Dots, spaces and hyphens are fine.";

  const email = normalEmail(values.email);
  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL.test(email)) errors.email = "That email does not look complete. Check the @ and the dot.";
  else if (emailTaken) errors.email = "An account with this email is already on this device. Log in instead.";

  if (values.password.length < 8 || values.password.length > 72) {
    errors.password = "Use 8 to 72 characters.";
  } else if (!/\p{L}/u.test(values.password) || !/\d/.test(values.password)) {
    errors.password = "Include at least one letter and one number.";
  }

  if (!values.confirm) errors.confirm = "Type the password again.";
  else if (values.confirm !== values.password) errors.confirm = "Those passwords do not match.";

  if (!STAGES.includes(values.stage as (typeof STAGES)[number])) {
    errors.stage = "Choose the stage that fits you best.";
  }

  if (values.institution.trim().length > 120) {
    errors.form = "The college name is too long. Keep it under 120 characters.";
  }

  return errors;
}

export function validateLogin(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!normalEmail(email)) errors.email = "Enter your email address.";
  else if (!EMAIL.test(normalEmail(email))) errors.email = "That email does not look complete.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

export function firstField(errors: FieldErrors): FieldName | null {
  const order: FieldName[] = ["name", "email", "password", "confirm", "stage", "form"];
  return order.find((key) => errors[key]) ?? null;
}
