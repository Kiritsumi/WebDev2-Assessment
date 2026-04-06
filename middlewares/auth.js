import jwt from "jsonwebtoken";
import { UserModel } from "../models/userModel.js";

const SECRET = "supersecret";

export async function attachCurrentUser(req, res, next) {
  const token = req.cookies?.token;

  if (!token) {
    req.user = null;
    res.locals.user = null;
    res.locals.isOrganiser = false;
    return next();
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    const user = await UserModel.findById(decoded.id);

    req.user = user || null;
    res.locals.user = user || null;
    res.locals.isOrganiser = user?.role === "organiser";
  } catch (err) {
    req.user = null;
    res.locals.user = null;
    res.locals.isOrganiser = false;
  }

  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect("/login");
  }
  next();
}

export function requireOrganiser(req, res, next) {
  if (!req.user || req.user.role !== "organiser") {
    return res.status(403).send("Forbidden");
  }
  next();
}

export { SECRET };