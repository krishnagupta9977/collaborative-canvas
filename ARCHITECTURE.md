# Architecture Documentation

This document explains the architecture, data flow, and key decisions for the Real-Time Collaborative Canvas.

## 1. Data Flow Diagram

The flow of a single drawing action is as follows:



1.  **Client A** draws on their canvas (`mousedown` + `mousemove`).
2.  `canvas.js` draws the segment locally for 0-latency feedback.
3.  `main.js` receives the `segment` object from `canvas.js`.
4.  `main.js` calls `emitDrawSegment(roomId, segment)` from `websocket.js`.
5.  `websocket.js` sends a `draw_segment` message to the Node.js server, including the `roomId` and `segment` data.
6.  `server.js` receives the message. It uses the `roomId` to find the correct room instance via `rooms.js`.
7.  `rooms.js` gets or creates a `DrawingState` instance for that `roomId`.
8.  `server.js` calls `roomState.addOperation(segment)` to save the segment to that room's history.
9.  `server.js` then broadcasts a `new_segment` message to *all other clients in that specific room* (`socket.to(roomId).broadcast.emit(...)`).
10. **Client B** (in the same room) receives the `new_segment` message via `websocket.js`.
11. `main.js` receives the event and calls `drawSegment(segment)` from `canvas.js`.
12. `canvas.js` draws the segment from Client A onto Client B's canvas.

## 2. WebSocket Protocol

The protocol is room-based. All client-to-server events (except `join_room`) must include a `roomId`.

### Client-to-Server Events

* `join_room (roomId: string)`
    * Sent once on connection. Tells the server which room this socket wants to join.
* `draw_segment (data: { roomId: string, ...segment })`
    * Sent on `mousemove`. `segment` is an object: `{ x0, y0, x1, y1, color, width }`.
* `request_undo (data: { roomId: string })`
    * Sent when the user clicks "Undo".
* `request_redo (data: { roomId: string })`
    * Sent when the user clicks "Redo".

### Server-to-Client Events

* `canvas_history (history: Array<segment>)`
    * Sent to a client immediately after they join a room. Contains the complete drawing history for that room.
* `new_segment (segment: object)`
    * Broadcast to all clients in a room (except the sender) when a new segment is drawn.
* `rebuild_canvas (history: Array<segment>)`
    * Broadcast to *all* clients in a room after an undo or redo. This forces all clients to clear their canvas and redraw from the new, authoritative history, guaranteeing consistency.

## 3. Undo/Redo Strategy (Global State Management)

This is the most complex part of the application.

* **Server-Authoritative:** The server is the **single source of truth**. The client *never* assumes its undo/redo is correct; it only *requests* an undo.
* **State Separation:**
    * `rooms.js` holds a global `Map` of all active rooms.
    * Each value in this `Map` is an instance of `DrawingState`.
    * `drawing-state.js` contains the `DrawingState` class, which manages two arrays for a *single* room: `operationLog` and `redoStack`.
* **Undo Flow:**
    1.  Client clicks "Undo" -> `emitUndo(roomId)`.
    2.  Server receives `request_undo`. It gets the `roomState` for that `roomId`.
    3.  It calls `roomState.undoOperation()`. This `pop()`s the last operation from `operationLog` and `push()`es it onto `redoStack`.
    4.  The server receives the *new* `operationLog` from the `undoOperation` method.
    5.  The server broadcasts `rebuild_canvas` with this new, shorter log to *everyone* in the room.
    6.  All clients (including the one who clicked undo) receive this, clear their canvas, and redraw from the new log.
* **Redo Flow:**
    1.  Client clicks "Redo" -> `emitRedo(roomId)`.
    2.  Server calls `roomState.redoOperation()`. This `pop()`s from `redoStack` and `push()`es onto `operationLog`.
    3.  Server broadcasts `rebuild_canvas` with the new, longer log to everyone in the room.
* **Consistency:** A new drawing operation (`addOperation`) clears the `redoStack`. This is standard behavior (like in Photoshop or Google Docs) and prevents branching histories. This "rebuild_canvas" approach is not the most network-efficient, but it is the most robust and simplest to implement, guaranteeing all clients are 100% in sync.

## 4. Performance & Conflict Resolution

* **Conflict Resolution:** Conflicts (two users drawing at the same millisecond) are resolved implicitly by Node.js's single-threaded event loop. Whichever `draw_segment` event hits the server first is added to the `operationLog` first. The other user's segment is added second. There is no data loss, just a (milliseconds) delay in one user's segment appearing.
* **Performance:** The main bottleneck is `rebuild_canvas` on every undo/redo. For a canvas with thousands of operations, this could be slow.
    * *Potential Optimization*: Instead of sending the *entire* log, the server could send a specialized `undid_segment` event. Clients would then need more complex logic to remove that specific segment, which is much harder to keep consistent. The current "rebuild" strategy was chosen for robustness over raw performance.