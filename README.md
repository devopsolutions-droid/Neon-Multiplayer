# NEON DRIFT — Multiplayer Sunset GP

A synthwave-style multiplayer racing game built with Three.js and WebSocket real-time networking.

## Features

- **Multiplayer Racing**: Race against up to 4 players in real-time
- **Room System**: Create or join rooms with unique room IDs
- **Drift Mechanics**: Hold space while turning to charge boost
- **Synthwave Aesthetic**: Neon visuals, retro sun, and atmospheric effects
- **Procedural Audio**: Engine sounds, drift noise, and ambient music (no external files)
- **Responsive Design**: Works on desktop and mobile with touch controls

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation

1. Install dependencies:
```bash
npm install
```

### Running the Game

1. Start the WebSocket server:
```bash
npm start
```

The server will start on `ws://localhost:8080`

2. Open `CAR neon-drift.html` in your web browser

**For local multiplayer testing:**
- Open multiple browser tabs/windows to `CAR neon-drift.html`
- Each tab represents a different player
- Join the same room ID to race together

## How to Play

### Controls

**Desktop:**
- `W` / `↑` - Accelerate
- `S` / `↓` - Brake / Reverse
- `A` / `D` / `←` / `→` - Steer
- `SPACE` - Drift + Turbo
- `ENTER` - Start race / Restart

**Mobile:**
- Touch controls appear automatically on mobile devices
- On-screen buttons for steering, accelerating, braking, and drifting

### Multiplayer

1. **Enter Lobby**: The game opens directly to the multiplayer lobby
2. **Enter Name**: Type your player name
3. **Join Room**: 
   - Leave room ID empty to create a new room
   - Enter a specific room ID to join an existing room
4. **Wait for Players**: Up to 4 players can join a room
5. **Start Race**: The first player (host) sees a "START RACE" button
6. **Race**: Complete 3 laps to finish
7. **Results**: See your finishing position and time

### Racing Tips

- **Drifting**: Hold space while turning to charge your drift boost
- **Boost Tiers**: Longer drifts = stronger boost (3 tiers)
- **Boost Pads**: Yellow pads on the track give instant speed boosts
- **Track Boundaries**: Hitting walls slows you down significantly
- **Lap Tracking**: Cross the finish line to complete laps

## Game Modes

- **Single Player**: Race against AI opponents (original mode)
- **Multiplayer**: Race against real players via WebSocket

## Technical Details

### Architecture

- **Frontend**: Single HTML file with embedded CSS and JavaScript
- **3D Engine**: Three.js (loaded from CDN)
- **Networking**: WebSocket server using Node.js `ws` library
- **Audio**: WebAudio API with procedural sound generation

### Network Protocol

The game uses JSON messages over WebSocket:

**Client → Server:**
- `join` - Join a room
- `playerUpdate` - Send position/state updates
- `startRace` - Host starts the race
- `leave` - Leave the room

**Server → Client:**
- `joined` - Successfully joined room
- `playerJoined` - New player joined
- `playerLeft` - Player left the room
- `playerUpdate` - Remote player state update
- `raceStart` - Race begins
- `playerFinished` - Player completed race

### Latency Compensation

Remote player positions are interpolated using exponential smoothing for smooth movement despite network latency.

## Troubleshooting

**Server won't start:**
- Check if port 8080 is already in use
- Ensure Node.js is properly installed

**Can't connect to server:**
- Verify the server is running (`npm start`)
- Check browser console for WebSocket errors
- Ensure firewall allows localhost connections

**Players not appearing:**
- Make sure all players are using the same room ID
- Check server console for connection logs

## File Structure

```
Neon Org/
├── package.json          # Node.js dependencies
├── server.js             # WebSocket server
├── CAR neon-drift.html   # Game client (HTML/CSS/JS)
└── README.md             # This file
```

## Customization

### Server Port

Edit `server.js` to change the WebSocket port:
```javascript
const wss = new WebSocket.Server({ port: 8080 });
```

Edit the client connection in `CAR neon-drift.html`:
```javascript
ws=new WebSocket(`${protocol}${host}:8080`);
```

### Car Colors

Modify the `CAR_COLORS` array in the client JavaScript:
```javascript
const CAR_COLORS=[0xff2e88, 0x00f0ff, 0xffe066, 0xa855f7];
```

### Track Layout

Modify the `controlPts2D` array to change the track shape:
```javascript
const controlPts2D=[
  [0,0],[42,-32],[104,-42],[152,-12],[160,42],[128,92],
  [68,102],[40,72],[4,92],[-52,112],[-112,92],[-142,42],
  [-120,-22],[-70,-52],[-30,-32]
];
```

## License

This is a personal project. Feel free to modify and use for educational purposes.

---

## Deployment

### Deploy to Heroku

1. **Install Heroku CLI** (if not already installed)
   ```bash
   npm install -g heroku
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create a new Heroku app**
   ```bash
   heroku create your-app-name
   ```

4. **Deploy**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

5. **Open your deployed app**
   ```bash
   heroku open
   ```

### Deploy to Render

1. Go to [render.com](https://render.com) and sign up
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Click "Deploy"

### Deploy to Railway

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect Node.js and deploy

### Deploy to Vercel

1. Install Vercel CLI
   ```bash
   npm install -g vercel
   ```

2. Deploy
   ```bash
   vercel
   ```

3. Follow the prompts to complete deployment

### Environment Variables

Most platforms will automatically set the `PORT` environment variable. The server is configured to use this:

```javascript
const PORT = process.env.PORT || 8080;
```

### Important Notes

- **WebSocket Support**: Ensure your deployment platform supports WebSocket connections
- **HTTPS**: The game automatically uses `wss://` when served over HTTPS
- **Free Tier Limitations**: Free tiers may have connection limits or sleep modes
- **Domain**: Update the WebSocket connection URL if using a custom domain

### Testing Deployment

After deployment:
1. Open the deployed URL in multiple browser tabs
2. Join the same room to test multiplayer functionality
3. Check browser console for any WebSocket connection errors
