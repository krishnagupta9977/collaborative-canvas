// --- Module-level state ---
let canvas;
let ctx;
let isDrawing = false;
let lastX = 0;
let lastY = 0;

// This object holds the current drawing options.
export const drawOptions = {
  color: '#000000',
  width: 5
};

export function initCanvas(canvasElement) {
  canvas = canvasElement;
  ctx = canvas.getContext('2d');

  // Set canvas to full screen
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - document.querySelector('.toolbar').offsetHeight;

  // Set default drawing styles
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

export function drawSegment(segment) {
  const { x0, y0, x1, y1, color, width } = segment;
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

export function rebuildCanvas(operationLog) {
  // Clear the entire canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Redraw every segment from the log
  for (const segment of operationLog) {
    drawSegment(segment);
  }
}

// --- Event Handlers ---

export function startDrawing(e) {
  isDrawing = true;
  [lastX, lastY] = [e.offsetX, e.offsetY];
}

export function stopDrawing() {
  isDrawing = false;
}

export function draw(e) {
  if (!isDrawing) return null;

  const currentX = e.offsetX;
  const currentY = e.offsetY;

  const segment = {
    x0: lastX,
    y0: lastY,
    x1: currentX,
    y1: currentY,
    color: drawOptions.color,
    width: drawOptions.width
  };

  // Draw locally
  drawSegment(segment);
  [lastX, lastY] = [currentX, currentY];

  // Return the segment to be broadcasted
  return segment;
}