import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("✅ Express test running on port 5000");
});

app.listen(5000, "0.0.0.0", () => {
  console.log("✅ Express is running on port 5000");
});
