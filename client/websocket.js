export const socket = io();

// --- Emitters (Client -> Server) ---

/**
 * Tells the server which room we want to join.
 * @param {string} roomId 
 */
export function joinRoom(roomId) {
  socket.emit('join_room', roomId);
}

/**
 * Emits a single drawing segment to the server for a specific room.
 * @param {string} roomId
 * @param {object} segment - The segment object to send.
 */
export function emitDrawSegment(roomId, segment) {
  // Send the roomId along with the segment data
  socket.emit('draw_segment', { roomId, ...segment });
}

/**
 * Emits a request to undo the last operation in a specific room.
 * @param {string} roomId
 */
export function emitUndo(roomId) {
  socket.emit('request_undo', { roomId });
}

/**
 * Emits a request to redo the last undone operation in a specific room.
 * @param {string} roomId
 */
export function emitRedo(roomId) {
  socket.emit('request_redo', { roomId });
}


// --- Listeners (Server -> Client) ---

export function onCanvasHistory(callback) {
  socket.on('canvas_history', callback);
}

export function onNewSegment(callback) {
  socket.on('new_segment', callback);
}

export function onRebuildCanvas(callback) {
  socket.on('rebuild_canvas', callback);
}