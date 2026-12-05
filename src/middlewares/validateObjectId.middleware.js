import mongoose from "mongoose";

// Rejects the request with 400 if any named field is not a valid ObjectId.
// Usage: validateObjectIds("body", "productId")
export const validateObjectIds =
  (source, ...fields) =>
  (req, res, next) => {
    for (const field of fields) {
      const value = req[source]?.[field];
      if (!mongoose.isValidObjectId(value)) {
        return res
          .status(400)
          .send(`Invalid ${field}: must be a 24-character hex id`);
      }
    }
    next();
  };
