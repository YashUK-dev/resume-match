require("dotenv").config();
const app = require("../Backend/src/app");
const connectDB = require("../Backend/src/config/database");

// Connect to the database
connectDB();

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
