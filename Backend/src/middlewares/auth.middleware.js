const jwt = require("jsonwebtoken");
const blackListTokenModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Token Not Provided" });
  }
  const isBlackListed = await blackListTokenModel.findOne({ token });

  if (isBlackListed) {
    return res.status(401).json({ message: "Token is Invalid" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
module.exports = { authUser };
