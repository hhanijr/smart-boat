# Marine Guardian (smart-boat)

An autonomous boat that finds and collects floating waste, with a live web dashboard for monitoring it.

## What it does

- Detects floating waste with a YOLOv8 model trained on a mix of self-collected and public images.
- Two ESP32 boards talk to each other and to a server to drive the boat.
- A React dashboard shows live data from the boat (Firebase, Socket.IO, maps with Leaflet, charts, video stream).

## Stack

- Detection: YOLOv8, Python
- Hardware: ESP32 x2
- Dashboard: React 18, TypeScript, Vite, Leaflet, Chart.js, i18next (multi-language)
- Server: Node.js, Express, Socket.IO

## Run the dashboard

```bash
npm run install-all
npm run dev
```

This starts the Express server and the Vite client together.

## Author

Mohammed Hani - AI Engineer (LLMs and Computer Vision), Cairo, Egypt.
GitHub: https://github.com/hhanijr
