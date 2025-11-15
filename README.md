# Real-Time Collaborative Canvas

This is a multi-user, multi-room collaborative drawing application built with Node.js, Express, Socket.io, and Vanilla JavaScript (HTML5 Canvas).

## 🚀 Features

* **Real-time Drawing**: See other users' drawings instantly.
* **Multi-Room Support**: Create or join any room by changing the URL (e.g., `/room-1`, `/my-project`). Users in different rooms have separate canvases.
* **Global Undo/Redo**: Undo/redo actions are synced for all users *in the same room*.
* **Drawing Tools**: Includes a brush with adjustable color and stroke width.
* **Separation of Concerns**: The backend is architected to separate server logic (`server.js`), room management (`rooms.js`), and state management (`drawing-state.js`).

## 🛠️ Technical Stack

* **Frontend**: Vanilla JavaScript (ES Modules), HTML5 Canvas, CSS
* **Backend**: Node.js, Express
* **Real-time**: `socket.io` (WebSockets)

## 📦 Local Setup and Installation

### Prerequisites

* [Node.js](https://nodejs.org/) (v16 or later recommended)
* npm (comes with Node.js)

### Installation

1.  **Clone the repository:**
    ```sh
    git clone <your-repo-url>
    cd collaborative-canvas
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Start the server:**
    ```sh
    npm start
    ```

4.  **Open the application:**
    Your server is now running at `http://localhost:3000`.

## 🧪 How to Test Collaboration

1.  **Open the default room** in your browser:
    `http://localhost:3000`

2.  **Open another tab or window** (Incognito mode works well) to the same address:
    `http://localhost:3000`
    * Draw in one window. It will appear in the other.
    * Click "Undo" in one window. It will undo in both.

3.  **Test a different room:**
    * Open a new tab and go to: `http://localhost:3000/test-room`
    * Open another tab and go to: `http://localhost:3000/another-room`
    * Drawings in `/test-room` will **not** appear in `/another-room` or the default room.

---
*Project based on an assignment specification.*