const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('guessService', {
  startGame: () => ipcRenderer.invoke('guess:start'),
  checkGuess: (guess) => ipcRenderer.invoke('guess:check', guess),
  saveScore: (name, attempts) => ipcRenderer.invoke('score:save', name, attempts),
  getScores: () => ipcRenderer.invoke('score:getAll')
});