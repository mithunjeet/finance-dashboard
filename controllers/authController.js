import User from "../models/User.js"
import jwt from "jsonwebtoken"

const generateToken = (userId) => {
 
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  })

}

export const register = async (req, res) => {
  const { name, email, password, role } = req.body
  console.log(req.body);
  console.log("hii in register controller")

  if (!name?.trim() || !email?.trim() || !password?.trim())
    return res.status(404).json("please enter all fields properly")

  const existingUser = await User.findOne({ email });
  if (existingUser)
    return res.status(404).json("An account with this email already exists")



  const assignedRole =
    role && ["viewer", "analyst"].includes(role) ? role : "viewer"

  const user = await User.create({
    name,
    email,
    password,
    role: assignedRole,
  });

  const token = generateToken(user._id)

  console.log("token generation")
  console.log(token)

  return res.status(200).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
  })


}

export const login = async (req, res) => {
  const { email, password } = req.body
  console.log(req.body)
  console.log("hii from login controller")


  if (!email?.trim() || !password?.trim())
    return res.status(404).json("Email and password are required")


  const user = await User.findOne({ email }).select("+password")

  if (!user) return res.status(404).json("Invalid email or password")

  const isMatch = await user.comparePassword(password)
  if (!isMatch) return res.status(404).json("Invalid email or password")

  if (!user.isActive) return res.status(404).json("Your account is inactive")

  const token = generateToken(user._id)
  console.log(token)
  return res.status(200).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
  })

}

export const getMe = async (req, res) => {
  console.log("hii from getme called");

  if (!req.user)
    return res.status(500).json("internal error")

  return res.status(200).json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    isActive: req.user.isActive,
    createdAt: req.user.createdAt,
  })


}