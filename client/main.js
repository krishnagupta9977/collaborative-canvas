import { 
  initCanvas, 
  startDrawing, 
  stopDrawing, 
  draw, 
  drawSegment, 
  rebuildCanvas, 
  drawOptions 
} from './canvas.js';

import {
  socket, // Import the socket instance
  joinRoom, // Import the new joinRoom function
  emitDrawSegment,
  emitUndo,
  emitRedo,
  onCanvasHistory,
  onNewSegment,
  onRebuildCanvas
} from './websocket.js';

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  
  // *** NEW ROOM LOGIC ***
  // Get room ID from the URL path (e.g., /my-room -> "my-room")
  // If no path, default to a room named "default".
  const roomId = window.location.pathname.split('/')[1] || 'default';
  document.title = `Canvas - ${roomId}`; // Set tab title
  
  // Tell the server we are joining this room
  joinRoom(roomId);

  // --- Canvas Setup ---
  const canvas = document.getElementById('drawing-canvas');
  initCanvas(canvas);

  // --- UI Event Listeners (Toolbar) ---
  const colorPicker = document.getElementById('color-picker');
  colorPicker.addEventListener('input', (e) => {
    drawOptions.color = e.target.value;
  });

  const strokeWidth = document.getElementById('stroke-width');
  strokeWidth.addEventListener('input', (e) => {
    drawOptions.width = e.target.value;
  });

  const undoBtn = document.getElementById('undo-btn');
  undoBtn.addEventListener('click', () => emitUndo(roomId)); // Send undo with roomId

  const redoBtn = document.getElementById('redo-btn');
  redoBtn.addEventListener('click', () => emitRedo(roomId)); // Send redo with roomId

  // --- Canvas Event Listeners (Local Drawing) ---
  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseleave', stopDrawing);

  canvas.addEventListener('mousemove', (e) => {
    const segment = draw(e); 
    if (segment) {
      emitDrawSegment(roomId, segment); // Send segment with roomId
    }
  });

  // --- WebSocket Event Listeners (Receiving from Server) ---
  onCanvasHistory(rebuildCanvas);
  onNewSegment(drawSegment);
  onRebuildCanvas(rebuildCanvas);
});