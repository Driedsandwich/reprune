export const SIDE = 4;
export const CELL_COUNT = SIDE * SIDE;
export const COLOURS = Object.freeze(['white', 'black', 'red', 'blue']);

export const referenceModel = Object.freeze({});
export const buggyModel = Object.freeze({ undoClearRedAsBlack: true });

// Used only by the measurement and its regression cases.
export const benchmarkModel = Object.freeze({
  ...buggyModel,
  redoBlueFillAsBlack: true,
});

export function replay(actions, model = referenceModel) {
  let grid = Array(CELL_COUNT).fill('white');
  const undoStack = [];
  const redoStack = [];
  const frames = [{ grid: grid.slice(), historyIndex: null }];

  for (const [index, action] of actions.entries()) {
    let historyIndex = null;
    switch (action.type) {
      case 'paint':
      case 'fill':
      case 'clearAll': {
        const before = grid;
        if (action.type === 'paint') {
          grid = grid.slice();
          grid[action.cell] = action.colour;
        } else {
          const colour = action.type === 'fill' ? action.colour : 'white';
          grid = Array(CELL_COUNT).fill(colour);
        }
        undoStack.push({ before, after: grid, action, index });
        redoStack.length = 0;
        break;
      }
      case 'undo': {
        const edit = undoStack.pop();
        if (!edit) break;
        redoStack.push(edit);
        historyIndex = edit.index;
        grid = edit.before;
        if (model.undoClearRedAsBlack && edit.action.type === 'clearAll') {
          grid = grid.map((colour) => colour === 'red' ? 'black' : colour);
        }
        break;
      }
      case 'redo': {
        const edit = redoStack.pop();
        if (!edit) break;
        undoStack.push(edit);
        historyIndex = edit.index;
        grid = edit.after;
        if (model.redoBlueFillAsBlack &&
            edit.action.type === 'fill' && edit.action.colour === 'blue') {
          grid = Array(CELL_COUNT).fill('black');
        }
        break;
      }
      default:
        throw new TypeError(`Unknown action: ${action.type}`);
    }

    frames.push({ grid: grid.slice(), historyIndex });
  }

  return frames;
}
