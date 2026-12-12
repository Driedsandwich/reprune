export const sample = Object.freeze({
  targetCell: 5,
  actions: Object.freeze([
    { type: 'paint', cell: 3, colour: 'blue' },
    { type: 'fill', colour: 'white' },
    { type: 'paint', cell: 12, colour: 'black' },
    { type: 'paint', cell: 5, colour: 'red' },
    { type: 'paint', cell: 9, colour: 'blue' },
    { type: 'clearAll' },
    { type: 'undo' },
    { type: 'paint', cell: 15, colour: 'blue' },
    { type: 'undo' },
    { type: 'paint', cell: 2, colour: 'white' },
  ].map(Object.freeze)),
});
