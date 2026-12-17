const jwt = require("jsonwebtoken");
const blackListTokenModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;
  const token = req.cookies.token || bearerToken;
  if (!token) {
    return res.status(401).json({ message: "Token Not Provided" });
  }

  try {
    const isBlackListed = await blackListTokenModel.findOne({ token });
    if (isBlackListed) {
      return res.status(401).json({ message: "Token is Invalid" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
module.exports = { authUser };
