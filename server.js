import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import resumeRoutes from "./routes/resume.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

/* ✅ Add this */
app.get("/", (req, res) => {
  res.send("🚀 Server is running...");
});

app.use("/api/resume", resumeRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
