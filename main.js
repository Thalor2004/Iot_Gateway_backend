const { app, BrowserWindow } = require('electron');
const path = require('path');
const { exec } = require('child_process');

function createWindow() {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    const reactServerURL = 'http://localhost:3000';
    console.log('Loading URL:', 'http://localhost:3000'); 
    win.loadURL(reactServerURL);
    win.removeMenu();
}

app.whenReady().then(() => {
    exec('npm run dev', (err, stdout, stderr) => {
        if (err) {
            console.error(`Error starting React server: ${err.message}`);
            return;
        }
        console.log('React server started');
        createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
