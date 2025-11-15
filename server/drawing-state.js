/**
 * Manages the drawing state for a single room.
 * This class encapsulates the operation log and redo stack.
 */
export class DrawingState {
  constructor() {
    this.operationLog = [];
    this.redoStack = [];
    console.log("New DrawingState created.");
  }

  /**
   * Adds a new drawing operation to the log.
   * This clears the redo stack.
   * @param {object} operation - The segment object { x0, y0, x1, y1, ... }
   */
  addOperation(operation) {
    this.operationLog.push(operation);
    this.redoStack = []; // Any new operation clears the redo stack
  }

  /**
   * Undoes the last operation.
   * Moves the operation from the log to the redo stack.
   * @returns {Array<object>} The new, complete operation log.
   */
  undoOperation() {
    if (this.operationLog.length === 0) {
      return this.operationLog;
    }
    const lastOp = this.operationLog.pop();
    this.redoStack.push(lastOp);
    return this.operationLog;
  }

  /**
   * Redoes the last undone operation.
   * Moves the operation from the redo stack back to the log.
   * @returns {Array<object>} The new, complete operation log.
   */
  redoOperation() {
    if (this.redoStack.length === 0) {
      return this.operationLog;
    }
    const opToRedo = this.redoStack.pop();
    this.operationLog.push(opToRedo);
    return this.operationLog;
  }

  /**
   * Gets the entire drawing history for this room.
   * @returns {Array<object>} The complete operation log.
   */
  getHistory() {
    return this.operationLog;
  }
}