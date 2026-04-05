import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// skip deleted data
transactionSchema.pre("find", function (next) {
  this.where({ isDeleted: false });
  next();
});

transactionSchema.pre("findOne", function (next) {
  this.where({ isDeleted: false });
  next();
});

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;