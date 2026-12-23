export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  let status = res.statusCode >= 400 ? res.statusCode : 500;
  let message = error.message || "Internal server error";

  if (error.name === "ZodError") {
    status = 400;
    message = error.issues.map((issue) => issue.message).join(", ");
  } else if (error.code === 11000) {
    status = 409;
    message = "A record with this value already exists.";
  } else if (error.name === "MulterError") {
    status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = error.code === "LIMIT_FILE_SIZE" ? "Image must be 5 MB or smaller." : error.message;
  } else if (error.message?.includes("Only JPG, PNG, and WEBP")) {
    status = 400;
  }

  console.error(`[API ERROR] ${req.method} ${req.originalUrl} | ${error.name}: ${error.message}`);
  res.status(status).json({ success: false, message });
}
