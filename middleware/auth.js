import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  console.log("protect middleware called");

  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token)
    return res.status(404).json("please login first");

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);

  if (!user)
    return res.status(404).json("user not found");

  if (!user.isActive)
    return res.status(404).json("your account is inactive");

  req.user = user;

  next();
};

export default protect;