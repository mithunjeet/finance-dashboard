import User from "../models/User.js";

export const getAllUsers = async (req, res) => {
  console.log(" hii getalluser side")

  const users = await User.find().select("-password").sort({ createdAt: 1 })

  return res.status(200).json({
    count: users.length,
    users,
  })


}




export const createUser = async (req, res) => {
  
  console.log(req.body)

  const { name, email, password, role } = req.body

  if (!name?.trim() || !email?.trim() || !password?.trim())
      return res.status(404).json("please enter all fields properly")

  const existingUser = await User.findOne({ email })
  if (existingUser)

    return res.status(404).json("user already exists with this email")

  const user = await User.create({ name, email, password, role })


  return res.status(200).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  })


}




export const updateUser = async (req, res) => {

  console.log("hiii updateUser ")

  const { id } = req.params

  if (!id) return res.status(404).json("please provide id")

  const { role, isActive, name } = req.body;

  if (id === req.user._id.toString() && isActive === false)
    return res.status(404).json("you cannot deactivate your own account")

  const user = await User.findByIdAndUpdate(
    id,
    { role, isActive, name },
    { new: true }
  ).select("-password")

  if (!user) return res.status(404).json("User not found")

  return res.status(200).json(user)
}



export const deleteUser = async (req, res) => {
  console.log("hii from delete user")
  console.log(req.params)


  const { id } = req.params
  if (!id) return res.status(404).json("please provide id")

  if (id === req.user._id.toString())

    return res.status(404).json("you cannot delete your own account")

  const user = await User.findByIdAndDelete(id)

  if (!user) return res.status(404).json("User not found")

  return res.status(200).json("User deleted successfully")


}

