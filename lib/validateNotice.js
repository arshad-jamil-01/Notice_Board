const CATEGORIES = ["Exam", "Event", "General"];
const PRIORITIES = ["Urgent", "Normal"];

// Validates and normalizes a notice payload coming from the API request body.
// Returns { errors, data } - if errors is a non-empty object, reject the request.
// This is the ONLY source of truth for validity: it runs on the server inside
// the API route, regardless of whatever the browser form already checked.
export function validateNotice(body) {
  const errors = {};
  const data = {};

  // ---- title ----
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 200) {
    errors.title = "Title must be 200 characters or fewer.";
  } else {
    data.title = title;
  }

  // ---- body ----
  const bodyText = typeof body.body === "string" ? body.body.trim() : "";
  if (!bodyText) {
    errors.body = "Body is required.";
  } else {
    data.body = bodyText;
  }

  // ---- category ----
  if (!CATEGORIES.includes(body.category)) {
    errors.category = `Category must be one of: ${CATEGORIES.join(", ")}.`;
  } else {
    data.category = body.category;
  }

  // ---- priority ----
  if (!PRIORITIES.includes(body.priority)) {
    errors.priority = `Priority must be one of: ${PRIORITIES.join(", ")}.`;
  } else {
    data.priority = body.priority;
  }

  // ---- publishDate ----
  const parsedDate = new Date(body.publishDate);
  if (!body.publishDate || Number.isNaN(parsedDate.getTime())) {
    errors.publishDate = "A valid publish date is required.";
  } else {
    data.publishDate = parsedDate;
  }

  // ---- image (optional bonus field) ----
  if (body.image !== undefined && body.image !== null && body.image !== "") {
    if (
      typeof body.image !== "string" ||
      !body.image.startsWith("data:image/")
    ) {
      errors.image = "Image must be a valid image file.";
    } else if (body.image.length > 5_000_000) {
      // roughly ~3.5MB of actual image data once base64 overhead is removed
      errors.image = "Image is too large (max ~3.5MB).";
    } else {
      data.image = body.image;
    }
  } else {
    data.image = null;
  }

  return { errors, data };
}
