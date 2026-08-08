const WebSocket = require('ws');
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Serve static files
app.use(express.static(__dirname));

// Serve the HTML file at root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'CAR neon-drift.html'));
});

const server = app.listen(PORT, () => {
  console.log(`HTTP server running on port ${PORT}`);
});

const wss = new WebSocket.Server({ server });

const rooms = {};
const clients = new Map();
const CAR_COLORS = [0xff2e88, 0x00f0ff, 0xffe066, 0xa855f7];

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

function broadcastToRoom(roomId, message, excludeClient = null) {
  const room = rooms[roomId];
  if (!room) return;
  
  room.players.forEach(playerId => {
    const client = clients.get(playerId);
    if (client && client.ws !== excludeClient && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message));
    }
  });
}

wss.on('connection', (ws) => {
  const clientId = generateId();
  clients.set(clientId, { ws, roomId: null, playerId: null });
  
  console.log(`Client connected: ${clientId}`);
  
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      
      switch (message.type) {
        case 'join':
          handleJoin(ws, clientId, message);
          break;
        case 'playerUpdate':
          handlePlayerUpdate(clientId, message);
          break;
        case 'startRace':
          handleStartRace(clientId, message);
          break;
        case 'finishRace':
          handleFinishRace(clientId, message);
          break;
        case 'leave':
          handleLeave(clientId);
          break;
        case 'emote':
          handleEmote(clientId, message);
          break;
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });
  
  ws.on('close', () => {
    handleLeave(clientId);
    clients.delete(clientId);
    console.log(`Client disconnected: ${clientId}`);
  });
  
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

function handleJoin(ws, clientId, message) {
  const { roomId, playerName } = message;
  const client = clients.get(clientId);
  
  if (!rooms[roomId]) {
    rooms[roomId] = {
      id: roomId,
      players: [],
      gameState: 'lobby',
      started: false
    };
  }
  
  const room = rooms[roomId];
  
  if (room.players.length >= 4) {
    ws.send(JSON.stringify({ type: 'error', message: 'Room is full' }));
    return;
  }
  
  client.roomId = roomId;
  client.playerId = clientId;
  client.playerName = playerName || `Player ${room.players.length + 1}`;
  // Assign color based on player position in room
  client.carColor = CAR_COLORS[room.players.length % CAR_COLORS.length];
  
  room.players.push(clientId);
  
  // Send current room state to new player
  const roomPlayers = room.players.map(pid => {
    const c = clients.get(pid);
    return {
      id: pid,
      name: c.playerName,
      carColor: c.carColor
    };
  });
  
  ws.send(JSON.stringify({
    type: 'joined',
    roomId,
    playerId: clientId,
    players: roomPlayers,
    gameState: room.gameState
  }));
  
  // Notify other players
  broadcastToRoom(roomId, {
    type: 'playerJoined',
    player: {
      id: clientId,
      name: client.playerName,
      carColor: client.carColor
    }
  }, ws);
  
  console.log(`Player ${client.playerName} joined room ${roomId} with color ${client.carColor.toString(16)}`);
}

function handlePlayerUpdate(clientId, message) {
  const client = clients.get(clientId);
  if (!client || !client.roomId) return;
  
  const updateMessage = {
    type: 'playerUpdate',
    playerId: clientId,
    ...message.data
  };
  
  broadcastToRoom(client.roomId, updateMessage, client.ws);
}

function handleStartRace(clientId, message) {
  const client = clients.get(clientId);
  if (!client || !client.roomId) return;
  
  const room = rooms[client.roomId];
  if (!room || room.started) return;
  
  room.started = true;
  room.gameState = 'racing';
  
  broadcastToRoom(client.roomId, {
    type: 'raceStart',
    timestamp: Date.now()
  });
}

function handleFinishRace(clientId, message) {
  const client = clients.get(clientId);
  if (!client || !client.roomId) return;
  
  broadcastToRoom(client.roomId, {
    type: 'playerFinished',
    playerId: clientId,
    finishTime: message.finishTime,
    position: message.position
  });
}

function handleLeave(clientId){
  const client = clients.get(clientId);
  if (!client || !client.roomId) return;
  
  const room = rooms[client.roomId];
  if (room) {
    room.players = room.players.filter(id => id !== clientId);
    
    broadcastToRoom(client.roomId, {
      type: 'playerLeft',
      playerId: clientId
    });
    
    // Clean up empty rooms
    if (room.players.length === 0) {
      delete rooms[client.roomId];
    }
  }
  
  client.roomId = null;
  client.playerId = null;
}

function handleEmote(clientId, message){
  const client = clients.get(clientId);
  if (!client || !client.roomId) return;
  
  broadcastToRoom(client.roomId, {
    type: 'emote',
    playerId: clientId,
    emoteIndex: message.emoteIndex
  }, client.ws);
}

console.log(`WebSocket server running on port ${PORT}`);
