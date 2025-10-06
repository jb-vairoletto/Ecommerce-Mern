const jwt = require("jsonwebtoken");

const auth = (requiredRole = null) => {
  return async (req, res, next) => {
    let token = req.headers["authorization"];
    if (!token) {
      return res
        .status(401)
        .json({ message: "Acceso denegado. No se proporcionó token." });
    }
    token = token.split(" ")[1];
    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
      if (err) {
        return res.status(400).json({ message: "Token invalido." });
      } else {
        console.log(decoded);
        req.user = decoded;
        if (requiredRole && decoded.role !== requiredRole) {
          return res
            .status(403)
            .json({ message: "Acceso denegado. Permisos insuficientes." });
        }

        next();
      }
    });
  };
};

const cookieAuth = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ message: "No se proporcionó token" });
    }

    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalido" });
  }
};

module.exports = { auth, cookieAuth };
