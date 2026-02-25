# WeatherStack Weather SaaS

A React weather app built with the [Weatherstack API](https://weatherstack.com/documentation), featuring a glassmorphic SaaS UI.

## Features

- **Current** — Real-time weather by city, ZIP, or coordinates (all plans)
- **Forecast** — Multi-day forecast (Professional plan and above)
- **Historical** — Past weather by date or date range (Standard plan and above)
- **Marine** — Marine weather and tides by latitude/longitude (Standard plan and above)
- **Locations** — Search and filter locations; use results in other endpoints (Standard plan and above)

Search uses location autocomplete where available. Units: Metric (°C), Fahrenheit (°F), Scientific (K).

## Setup

1. Copy `.env.example` to `.env` and set your Weatherstack API key:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set `VITE_WEATHERSTACK_API_KEY=your_key`.

2. Install and run:
   ```bash
   npm install
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## API key

Get a key at [weatherstack.com](https://weatherstack.com). The free plan supports the **Current** endpoint only; Forecast, Historical, Marine, and Autocomplete require higher tiers.
