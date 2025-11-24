const { app, BrowserWindow } = require('electron');
const path = require('path');
const axios = require('axios');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 860,
    height: 460,
    webPreferences: {
      nodeIntegration: true
    }
  });
  
  // Load your frontend
  const frontendUrl = 'http://localhost:3000'
  // mainWindow.loadURL(frontendUrl);

  const checkServer = () => {
    axios.get(frontendUrl)
      .then(() => {
        // Load the React app once the server responds
        mainWindow.loadURL(frontendUrl);
        mainWindow.removeMenu();
      })
      .catch((error) => {
        console.log('Server not ready, retrying in 2 seconds...');
        setTimeout(checkServer, 2000);  // Retry every 2 seconds
      });
  };

  checkServer();  // Start checking the server readiness

  mainWindow.on('closed', function() {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', function() {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function() {
  if (mainWindow === null) {
    createWindow();
  }
});
