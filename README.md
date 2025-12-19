# Google Maps Clone

A full-featured Google Maps clone built with Next.js, TypeScript, Tailwind CSS, Node.js, and Express. This application provides an interactive map interface with location-based search, filtering, and detailed place information.

## Features

- 🗺️ Interactive Google Maps integration
- 📍 Automatic geolocation detection
- 🔍 Search and filter places (Restaurants, Hotels, Things to do, etc.)
- 📋 Detailed place information panels
- ⭐ Ratings and reviews display
- 📱 Responsive design
- 🎨 Modern UI with Tailwind CSS

## Prerequisites

- Node.js 18+ and npm
- Google Maps API key with the following APIs enabled:
  - Maps JavaScript API
  - Places API
  - Geocoding API

## Setup Instructions

1. **Clone the repository** (if applicable) or navigate to the project directory:
   ```bash
   cd google-maps
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Get a Google Maps API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the required APIs (Maps JavaScript API, Places API, Geocoding API)
   - Create credentials (API Key)
   - Restrict the API key to your domain (optional but recommended)

4. **Configure environment variables**:
   - Create a `.env.local` file in the root directory:
     ```env
     NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
     PORT=3001
     ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

   **Note**: The Express server (`server.js`) is no longer needed as we use Next.js API routes. You can ignore it or remove it if you prefer.

## Project Structure

```
google-maps/
├── app/
│   ├── page.tsx          # Main map page component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── FilterButtons.tsx # Filter buttons component
│   └── ResultsPanel.tsx  # Results and details panel
├── server.js             # Express backend server
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## Usage

1. **Allow Location Access**: When you first open the app, allow location access to use your current position.

2. **Filter Places**: Use the filter buttons at the top to search for:
   - Restaurants
   - Hotels
   - Things to do
   - Gas Stations
   - Shopping
   - Gyms

3. **View Results**: Click on any place marker on the map or any result in the list to see detailed information including:
   - Photos
   - Ratings and reviews
   - Address and contact information
   - Opening hours
   - Website links

4. **Navigate**: The map will automatically adjust to show all results, and clicking on a place will center the map on that location.

## API Endpoints

The Next.js API routes provide the following endpoints:

- `POST /api/places` - Search for places by type and location
- `POST /api/place-details` - Get detailed information about a specific place
- `GET /api/place-photo` - Proxy for Google Places photos

## Technologies Used

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Express** - Backend server
- **Google Maps JavaScript API** - Map rendering
- **Google Places API** - Place search and details

## Notes

- The app uses your browser's geolocation API to detect your current position
- If geolocation is denied, the app defaults to New York City
- Make sure your Google Maps API key has billing enabled (Google provides free credits)
- The dark map with "For development purposes only" watermark appears when:
  - The API key is not configured
  - Billing is not enabled on your Google Cloud project
  - The API key has restrictions that prevent it from working
- The Next.js dev server runs on port 3000

## Troubleshooting

- **Map not loading**: Check that your Google Maps API key is correctly set in `.env.local`
- **No results showing**: Verify that Places API is enabled in your Google Cloud Console
- **CORS errors**: Ensure the Express server is running on port 3001
- **Location not working**: Check browser permissions for location access

## License

MIT
