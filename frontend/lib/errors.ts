/** FastAPI returns `detail` as a string, or as a list for validation errors. */
export function errorMessage(detail: unknown, fallback = "Something went wrong"): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) {
    return String(detail[0].msg).replace(/^Value error, /, "");
  }
  return fallback;
}
