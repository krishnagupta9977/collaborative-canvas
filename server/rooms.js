import { DrawingState } from './drawing-state.js';

/**
 * A Map to store the DrawingState for each active room.
 * Key: roomId (string)
 * Value: DrawingState (instance)
 */
const rooms = new Map();

/**
 * Gets the state manager for a given room.
 * If the room doesn't exist, it creates a new one.
 * @param {string} roomId - The ID of the room to get or create.
 * @returns {DrawingState} The state manager for that room.
 */
export function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    console.log(`Creating new room: ${roomId}`);
    rooms.set(roomId, new DrawingState());
  }
  return rooms.get(roomId);
}

// Optional: Add logic here to clean up empty rooms after a certain time.