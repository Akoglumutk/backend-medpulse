// backend/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // PDF metinleri büyük olacağı için limiti artırdık

// Google Gemini Kurulumu
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Test Rotası
app.get("/", (req, res) => {
  res.send("Backend (Gemini) çalışıyor!");
});

// AI Sohbet Rotası
app.post("/api/chat", async (req, res) => {
  const { message, systemPrompt } = req.body;

  try {
    // Model Seçimi: gemini-1.5-flash (Hızlı ve yüksek kapasiteli)
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      // Gemini'de system prompt 'systemInstruction' olarak verilir
      systemInstruction: systemPrompt || "Sen yardımcı bir asistansın.",
    });

    // Mesajı gönder ve cevap bekle
    const result = await model.generateContent(message);
    const response = await result.response;
    const text = response.text();

    res.json({ result: text });

  } catch (error) {
    console.error("Gemini Hatası:", error);
    // Hata detayını frontend'e gönder
    res.status(500).json({ error: error.message || "AI servisinde hata oluştu." });
  }
});

app.listen(port, () => {
  console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});