import Transaction from "../models/Transaction.js"

export const getSummary = async (req, res) => {
  console.log("hii this side getSummary")

  const totals = await Transaction.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ])

  let totalIncome = 0
  let totalExpenses = 0
  let incomeCount = 0
  let expenseCount = 0

  totals.forEach((item) => {
    if (item._id === "income") {
      totalIncome = item.total
      incomeCount = item.count

    } else if(item._id === "expense") {
      totalExpenses = item.total
      expenseCount = item.count
    }
  });

  const netBalance = totalIncome - totalExpenses

  return res.status(200).json({
    totalIncome,
    totalExpenses,
    netBalance,
    incomeCount,
    expenseCount,
    totalTransactions : incomeCount + expenseCount,
  })

}

export const getCategoryBreakdown = async (req, res) => {
  console.log("getCategoryBreakdown  controller called")


  const { type } = req.query

  const matchStage = { isDeleted: false };
  if (type && ["income", "expense"].includes(type)) {
    matchStage.type = type
  }



  const breakdown = await Transaction.aggregate([
    { $match: matchStage },

    {
      $group: {
        _id: { category: "$category", type: "$type" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },


    {
      $project: {
        _id: 0,
        category: "$_id.category",
        type: "$_id.type",
        total: 1,
        count: 1,
      },
    },
    
    { $sort: { total: -1 } },
  ])

  return res.status(200).json(breakdown)


}

export const getMonthlyTrends = async (req, res) => {
  console.log("hii from getMonthlyTrends side")

  const { year } = req.query
  const targetYear = parseInt(year) || new Date().getFullYear();

  const trends = await Transaction.aggregate([
    {
      $match: {
        isDeleted: false,
        date: {
          $gte: new Date(`${targetYear}-01-01`),
          $lte: new Date(`${targetYear}-12-31`),
        },
      },
    },

    {
      $group: {
        _id: {
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },

    {
      $project: {
        _id: 0,
        month: "$_id.month",
        type: "$_id.type",
        total: 1,
      },
    },


    { $sort: { month: 1 } },


  ])

  const monthlyData = {}

  for (let m = 1; m <= 12; m++) {
    monthlyData[m] = { month: m, income: 0, expense: 0 }
  }

  trends.forEach((item) => {

    if (monthlyData[item.month]) {
      monthlyData[item.month][item.type] = item.total
    }

  })

  return res.status(200).json({
    year: targetYear,
    trends: Object.values(monthlyData),
  })


}

export const getRecentActivity = async (req, res) => {
  console.log(" hii from getRecentActivity side")

  const limit = parseInt(req.query.limit) || 10

  const recent = await Transaction.find()
    .populate("createdBy", "name")
    .sort({ createdAt: -1 })
    .limit(limit);

  return res.status(200).json({
    count: recent.length,
    recentActivity: recent,
  })


}

export const getWeeklyTrends = async (req, res) => {
  console.log(" hii from getWeeklyTrends  controller");

  const sevenDaysAgo = new Date()

  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const weekly = await Transaction.aggregate([
    {
      $match: {
        isDeleted: false,
        date: { $gte: sevenDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          day: { $dayOfMonth: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
    {
      $project: {
        _id: 0,
        day: "$_id.day",
        month: "$_id.month",
        type: "$_id.type",
        total: 1,
      },
    },
    { $sort: { month: 1, day: 1 } },
  ])

  return res.status(200).json(weekly)

}