const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Enable CORS (for frontend access)
app.use(cors());

// SofaScore API base URL
const SOFA_BASE_URL = "https://api.sofascore.com/";

// Configure Axios with default headers
const sofaApi = axios.create({
  baseURL: SOFA_BASE_URL,
  headers: {
    "User-Agent": "Mozilla/5.0 (Android LiveFutaa)",
    "Accept": "application/json",
    "Referer": "https://www.sofascore.com/",
    "Origin": "https://www.sofascore.com",
  },
});

// ----------------------
// PROXY ENDPOINTS
// ----------------------

// 1. Get live football events
app.get("/api/live-events/:sport", async (req, res) => {
  try {
    const { sport } = req.params;
    const response = await sofaApi.get(`api/v1/sport/${sport}/events/live`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get scheduled events (by date)
app.get("/api/scheduled-events/:sport/:date", async (req, res) => {
  try {
    const { sport, date } = req.params;
    const response = await sofaApi.get(`api/v1/sport/${sport}/scheduled-events/${date}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get match details
app.get("/api/match/:matchId", async (req, res) => {
  try {
    const { matchId } = req.params;
    const response = await sofaApi.get(`api/v1/event/${matchId}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Get match statistics
app.get("/api/match/:matchId/statistics", async (req, res) => {
  try {
    const { matchId } = req.params;
    const response = await sofaApi.get(`mobile/v4/event/${matchId}/statistics`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Get match incidents (goals, cards, subs)
app.get("/api/match/:matchId/incidents", async (req, res) => {
  try {
    const { matchId } = req.params;
    const response = await sofaApi.get(`api/v1/event/${matchId}/incidents`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Get H2H events
app.get("/api/h2h/:customId", async (req, res) => {
  try {
    const { customId } = req.params;
    const response = await sofaApi.get(`api/v1/event/${customId}/h2h/events`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});