const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const ticketRoutes = require("./routes/ticketRoutes");

const app = express();   // ✅ app is created here

app.use(cors());
app.use(express.json());

app.use("/api/tickets", ticketRoutes);

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/qrcodeTickets")
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log(err));

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});