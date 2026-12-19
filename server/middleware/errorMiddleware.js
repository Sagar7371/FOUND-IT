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
    message = "An account with this email already exists.";
  }

  if (process.env.NODE_ENV !== "production") console.error(error);
  res.status(status).json({ success: false, message });
}
