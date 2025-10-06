const express = require("express");
const router = express.Router();

const User = require("../models/UserSchema");
const bcrypt = require("bcrypt");
const { cookieAuth } = require("../auth/middleware");
const jwt = require("jsonwebtoken");

router.post("/register", async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res
      .status(400)
      .json({ message: "Correo, nombre, y contraseña son requeridos." });
  }

  let user = await User.findOne({ email });
  if (user) {
    return res.status(400).json({ message: "Usuario existente" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    email,
    password: hashedPassword,
    name,
    role: "user",
  });

  await newUser.save();

  let token = jwt.sign(
    { email, id: newUser._id, role: newUser.role },
    process.env.SECRET_KEY,
    { expiresIn: "1w" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res
    .status(201)
    .json({
      message: "Usuario registrado con éxito",
      user: newUser,
      token,
      role: newUser.role,
    });
});

router.post("/signin", async (req, res) => {
  const { password, email } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Correo y contraseña son requeridos" });
  }

  let user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    const role = (user.role || "user").trim();
    let token = jwt.sign(
      { email, id: user._id, role },
      process.env.SECRET_KEY,
      { expiresIn: "1w" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const redirectPath = role === "admin" ? "/admin" : "/";
    console.log({ role, redirectPath });
    return res
      .status(200)
      .json({
        message: "Sesion iniciada con éxito",
        user,
        token,
        role,
        redirect: redirectPath,
      });
  } else {
    return res.status(400).json({ message: "Correo o contraseña invalidos" });
  }
});

router.get("/verify", cookieAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Usuario no encontrado" });
    }

    res.status(200).json({
      message: "Token válido",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(401).json({ message: "Token inválido" });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.status(200).json({ message: "Sesion cerrada con éxito" });
});

router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  return res.status(200).json({ user });
});

module.exports = router;
