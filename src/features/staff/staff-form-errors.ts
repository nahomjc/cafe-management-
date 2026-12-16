export type StaffFormError = {
  message: string;
  field?: "name" | "phone" | "username" | "password" | "role" | "telegramUserId";
};

export function mapStaffInviteError(msg: string): StaffFormError {
  switch (msg) {
    case "INVALID_USERNAME":
      return {
        field: "username",
        message: "Username: 3–32 chars, lowercase letters, numbers, underscore",
      };
    case "USERNAME_TAKEN":
      return { field: "username", message: "Username already in use" };
    case "WEAK_PASSWORD":
      return { field: "password", message: "Password must be at least 8 characters" };
    case "INVALID_ROLE":
      return { field: "role", message: "Choose a valid role" };
    case "INVALID_PHONE":
      return { field: "phone", message: "Enter a valid phone number (9–15 digits)" };
    case "VALIDATION":
      return { field: "name", message: "Full name is required" };
    default:
      return { message: "Could not send invite. Check the fields and try again." };
  }
}

export function mapStaffSaveError(msg: string): StaffFormError {
  switch (msg) {
    case "INVALID_IMAGE_TYPE":
      return { message: "Photo must be JPEG, PNG, or WebP" };
    case "IMAGE_TOO_LARGE":
      return { message: "Photo is too large (max 5 MB)" };
    case "INVALID_ROLE":
      return { field: "role", message: "Choose a valid role" };
    case "NOT_FOUND":
      return { message: "Staff member not found. Refresh the page." };
    default:
      return { message: "Could not save changes. Try again." };
  }
}