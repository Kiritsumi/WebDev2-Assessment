import jwt from "jsonwebtoken";
import { UserModel } from "../models/userModel.js";
import { SECRET } from "../middlewares/auth.js";

export function loginPage(req, res) {
  res.render("login", {
    title: "Login",
    year: new Date().getFullYear(),
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await UserModel.findByEmail(email);

  if (!user || user.password !== password) {
    return res.status(401).render("error", {
      title: "Login failed",
      message: "Invalid email or password.",
      year: new Date().getFullYear(),
    });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    SECRET,
    { expiresIn: "1d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
  });

  res.redirect("/");
}

export function logout(req, res) {
  res.clearCookie("token");
  res.redirect("/");
}