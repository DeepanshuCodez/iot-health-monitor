# IoT Health Monitoring Backend

## Project Overview
Yeh backend server IoT-based health monitoring system ke liye bana hai. Isme ESP32 microcontroller se aane wale health sensor data (heart rate, SpO2, temperature) ko receive karke MongoDB database me store kiya jata hai, aur frontend ko API ke through data diya jata hai.

## Setup Instructions

### 1. Dependencies Install Karein
```bash
npm install
```

### 2. Environment Variables Set Karein
- `.env.example` file ko copy karke `.env` naam se nayi file banayein:
  ```bash
  cp .env.example .env
  ```
- `.env` file me apna MongoDB connection string (`MONGO_URI`) aur port (`PORT`) set karein.

### 3. Server Start Karein
```bash
npm run dev
```
Ya phir
```bash
npm start
```

## API Endpoints

- **POST /api/vitals**  
  ESP32 se sensor data receive karta hai.  
  **Body Example:**
  ```json
  {
    "heartRate": 82,
    "spo2": 97,
    "temperature": 36.9
  }
  ```

- **GET /api/vitals**  
  Latest (sabse recent) sensor data deta hai.

- **GET /api/vitals/history?limit=20**  
  Recent 20 readings deta hai (limit aap change kar sakte hain).

## Notes
- Is backend ko chalane ke liye Node.js aur MongoDB (local ya Atlas) ki zarurat hai.
- Frontend React app alag folder me hai.