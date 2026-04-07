const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let secretNumber = null;
let attempts = 0;

const scoreFile = path.join(__dirname, 'scores.json');

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('guess:start', async () => {
  secretNumber = Math.floor(Math.random() * 100) + 1;
  attempts = 0;
  return { success: true };
});

ipcMain.handle('guess:check', async (event, guess) => {
  const value = Number(guess);

  if (!value || value < 1 || value > 100) {
    return { status: 'invalide', attempts };
  }

  attempts++;

  if (value < secretNumber) {
    return { status: 'trop_petit', attempts };
  }

  if (value > secretNumber) {
    return { status: 'trop_grand', attempts };
  }

  return { status: 'gagne', attempts };
});

ipcMain.handle('score:save', async (event, playerName, attempts) => {
  let scores = [];

  if (fs.existsSync(scoreFile)) {
    scores = JSON.parse(fs.readFileSync(scoreFile));
  }

  scores.push({ name: playerName, attempts });

  scores.sort((a, b) => a.attempts - b.attempts);

  scores = scores.slice(0, 5);

  fs.writeFileSync(scoreFile, JSON.stringify(scores, null, 2));

  return scores;
});

ipcMain.handle('score:getAll', async () => {
  if (!fs.existsSync(scoreFile)) return [];

  return JSON.parse(fs.readFileSync(scoreFile));
});