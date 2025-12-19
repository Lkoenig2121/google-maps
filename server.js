const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Serve static files from the Next.js build
app.use(express.static(path.join(__dirname, '.next')));

// API route for Google Places API
app.post('/api/places', async (req, res) => {
  try {
    const { query, location, type } = req.body;
    
    if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const baseUrl = 'https://maps.googleapis.com/maps/api/place/textsearch/json';
    const searchQuery = query || (type ? `${type} near me` : 'restaurant near me');
    const params = new URLSearchParams({
      query: searchQuery,
      location: location ? `${location.lat},${location.lng}` : '',
      radius: '5000',
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    });

    const response = await fetch(`${baseUrl}?${params}`);
    const data = await response.json();

    if (data.status === 'OK') {
      res.json(data);
    } else {
      res.status(400).json({ error: data.error_message || 'Failed to fetch places' });
    }
  } catch (error) {
    console.error('Error fetching places:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API route for place details
app.post('/api/place-details', async (req, res) => {
  try {
    const { placeId } = req.body;
    
    if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const baseUrl = 'https://maps.googleapis.com/maps/api/place/details/json';
    const params = new URLSearchParams({
      place_id: placeId,
      fields: 'name,rating,formatted_phone_number,formatted_address,opening_hours,photos,reviews,website,types,geometry',
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    });

    const response = await fetch(`${baseUrl}?${params}`);
    const data = await response.json();

    if (data.status === 'OK') {
      res.json(data);
    } else {
      res.status(400).json({ error: data.error_message || 'Failed to fetch place details' });
    }
  } catch (error) {
    console.error('Error fetching place details:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

