const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});

// Configuration
const API_BASE = 'https://api.sofascore.com/api/v1';
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Referer': 'https://www.sofascore.com/',
    'Accept': '*/*',
    'Authority': 'api.sofascore.com'
};

// Helper function to handle API requests
const fetchData = async (url) => {
    try {
        const response = await axios.get(url, { headers: HEADERS });
        return response.data;
    } catch (error) {
        console.error(`API request failed: ${error.message}`);
        throw new Error('Failed to fetch data from SofaScore API');
    }
};

// Get live matches
app.get('/matches/live', async (req, res) => {
    try {
        const { data } = await fetchData(`${API_BASE}/sport/football/events/live`);
        const matches = data.events.map(event => ({
            id: event.id,
            tournament: event.tournament.name,
            homeTeam: event.homeTeam.name,
            awayTeam: event.awayTeam.name,
            homeScore: event.homeScore.current,
            awayScore: event.awayScore.current,
            status: event.status.description,
            time: event.time?.current ?? 0
        }));
        res.json(matches);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get match details by ID
app.get('/match/:id', async (req, res) => {
    try {
        const matchId = req.params.id;
        const [eventData, statisticsData] = await Promise.all([
            fetchData(`${API_BASE}/event/${matchId}`),
            fetchData(`${API_BASE}/event/${matchId}/statistics`)
        ]);

        const match = {
            id: matchId,
            homeTeam: eventData.event.homeTeam.name,
            awayTeam: eventData.event.awayTeam.name,
            score: `${eventData.event.homeScore.current} - ${eventData.event.awayScore.current}`,
            status: eventData.event.status.description,
            tournament: eventData.event.tournament.name,
            startTime: new Date(eventData.event.startTimestamp * 1000),
            statistics: statisticsData.groups.map(group => ({
                groupName: group.groupName,
                statisticsItems: group.statisticsItems.map(item => ({
                    name: item.name,
                    home: item.home,
                    away: item.away
                }))
            }))
        };

        res.json(match);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Endpoints:
  • Live matches: /matches/live
  • Match details: /match/:id`);
});