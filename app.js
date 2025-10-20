const express = require('express');
const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to handle CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});

// Configuration for Puppeteer
const PUPPETEER_OPTIONS = {
    headless: true,
    args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080'
    ]
};

// Scrape live matches
app.get('/matches/live', async (req, res) => {
    try {
        const browser = await puppeteer.launch(PUPPETEER_OPTIONS);
        const page = await browser.newPage();

        // Navigate to SofaScore live matches page
        await page.goto('https://www.sofascore.com/football/live', {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        // Wait for match elements to load
        await page.waitForSelector('.sc-fqkvVR.kjUQjZ', { timeout: 15000 });

        // Get page content and parse with Cheerio
        const content = await page.content();
        await browser.close();

        const $ = cheerio.load(content);
        const matches = [];

        // Extract match data
        $('.sc-fqkvVR.kjUQjZ').each((i, element) => {
            const match = $(element);

            // Extract team names
            const homeTeam = match.find('.sc-hLBbgP.dGJRFl').first().text().trim();
            const awayTeam = match.find('.sc-hLBbgP.dGJRFl').last().text().trim();

            // Extract scores
            const homeScore = match.find('.sc-eDvSVe.hfQwYQ').first().text().trim();
            const awayScore = match.find('.sc-eDvSVe.hfQwYQ').last().text().trim();

            // Extract match status
            const status = match.find('.sc-hLBbgP.jcLydU').text().trim();

            // Extract tournament name
            const tournament = match.find('.sc-hLBbgP.dSgTVl').text().trim();

            // Extract match time
            const time = match.find('.sc-hLBbgP.dSgTVl').next().text().trim();

            // Add match to results
            matches.push({
                homeTeam,
                awayTeam,
                homeScore: parseInt(homeScore) || 0,
                awayScore: parseInt(awayScore) || 0,
                status,
                tournament,
                time: time || status,
                matchUrl: `https://www.sofascore.com${match.attr('href')}`
            });
        });

        res.json(matches);
    } catch (error) {
        console.error('Scraping error:', error);
        res.status(500).json({ error: 'Failed to scrape live matches' });
    }
});

// Scrape match details
app.get('/match/:id', async (req, res) => {
    try {
        const matchId = req.params.id;
        const browser = await puppeteer.launch(PUPPETEER_OPTIONS);
        const page = await browser.newPage();

        // Navigate to match page
        await page.goto(`https://www.sofascore.com/event/${matchId}`, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        // Wait for main content to load
        await page.waitForSelector('.sc-fqkvVR.cUvRjY', { timeout: 15000 });

        // Get page content and parse with Cheerio
        const content = await page.content();
        await browser.close();

        const $ = cheerio.load(content);

        // Extract match details
        const details = {
            id: matchId,
            homeTeam: $('.sc-hLBbgP.jvXWmR').first().text().trim(),
            awayTeam: $('.sc-hLBbgP.jvXWmR').last().text().trim(),
            homeScore: parseInt($('.sc-eDvSVe.eWtXZf').first().text().trim()) || 0,
            awayScore: parseInt($('.sc-eDvSVe.eWtXZf').last().text().trim()) || 0,
            status: $('.sc-hLBbgP.jcLydU').first().text().trim(),
            tournament: $('.sc-hLBbgP.dSgTVl').first().text().trim(),
            venue: $('.sc-hLBbgP.gjLbww').text().trim(),
            date: $('.sc-hLBbgP.byYcmj').text().trim(),
            statistics: []
        };

        // Extract statistics
        $('.sc-fqkvVR.eyXpPj').each((i, element) => {
            const stat = $(element);
            const statName = stat.find('.sc-hLBbgP.bLpUrU').text().trim();
            const homeValue = stat.find('.sc-eDvSVe.fpEDtU').first().text().trim();
            const awayValue = stat.find('.sc-eDvSVe.fpEDtU').last().text().trim();

            details.statistics.push({
                statName,
                homeValue,
                awayValue
            });
        });

        res.json(details);
    } catch (error) {
        console.error('Scraping error:', error);
        res.status(500).json({ error: 'Failed to scrape match details' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log('Endpoints:');
    console.log(`- GET /matches/live - Live matches data`);
    console.log(`- GET /match/:id - Detailed match data`);
});