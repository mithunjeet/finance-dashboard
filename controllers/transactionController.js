import Transaction from "../models/Transaction.js";



export const getTransactions = async (req, res) => {




  const { type, category, startDate, endDate, page, limit, search } = req.query
  console.log(req.query)


  const filter = { isDeleted: false }

  if(type && ["income", "expense"].includes(type)) {
      filter.type = type
  }

  if(category) {
    
    filter.category = { $regex: category, $options: "i" }


  }

  if(startDate || endDate){
    filter.date = {}

    if (startDate) filter.date.$gte = new Date(startDate)

    if (endDate) filter.date.$lte = new Date(endDate)

  }

  if(search){

    filter.$or=[
      { notes: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ]


  }

  const pageNo = parseInt(page) || 1
  const limitNo = parseInt(limit) || 10
  const skip = (pageNo - 1) * limitNo

  const transactions = await Transaction.find(filter)
    .populate("createdBy", "name email")
    .sort({ date: -1 })
    .skip(skip)
    .limit(limitNo)


  const total = await Transaction.countDocuments(filter)

  return res.status(200).json({
    count: transactions.length,
    total,
    totalPages: Math.ceil(total / limitNo),
    currentPage: pageNo,
    transactions,

  })

}





export const getTransaction = async (req, res) => {
  console.log("getTransaction called");

  const { id } = req.params;
  if (!id) return res.status(404).json("please provide id");

  const transaction = await Transaction.findById(id).populate(
    "createdBy",
    "name email"
  );

  if (!transaction)
    return res.status(404).json("Transaction not found");

  return res.status(200).json(transaction);
};




export const createTransaction = async (req, res) => {
  console.log("createTransaction called");

  const { amount, type, category, date, notes } = req.body;

  if (!amount || !type || !category)
    return res.status(404).json("please enter all required fields");

  const transaction = await Transaction.create({
    amount,
    type,
    category,
    date: date || new Date(),
    notes,
    createdBy: req.user._id,
  });

  await transaction.populate("createdBy", "name email");

  return res.status(200).json(transaction);
};





export const updateTransaction = async (req, res) => {
  console.log("updateTransaction called");

  const { id } = req.params;
  if (!id) return res.status(404).json("please provide id");

  const { amount, type, category, date, notes } = req.body;

  const transaction = await Transaction.findByIdAndUpdate(
    id,
    { amount, type, category, date, notes },
    { new: true }
  ).populate("createdBy", "name email");

  if (!transaction)
    return res.status(404).json("Transaction not found");

  return res.status(200).json(transaction);
};

export const deleteTransaction = async (req, res) => {
  console.log("deleteTransaction called");

  const { id } = req.params;
  if (!id) return res.status(404).json("please provide id");

  const transaction = await Transaction.findByIdAndUpdate(
    id,
    { isDeleted: true },
    { new: true }
  );

  if (!transaction)
    return res.status(404).json("Transaction not found");

  return res.status(200).json("Transaction deleted successfully");
};