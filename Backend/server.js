require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/database");

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing required environment variables: MONGO_URI or JWT_SECRET");
  process.exit(1);
}

// Connect to the database
connectDB();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
