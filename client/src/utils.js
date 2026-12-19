// Turns a stored date into readable text, e.g. "10 Mar 2027"
export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // dates are saved at midnight UTC, so show them as UTC
  });