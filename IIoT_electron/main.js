const { app, BrowserWindow, screen } = require('electron');
const path = require('path');
let mainWindow;

function createWindow() {
    const mainScreen = screen.getPrimaryDisplay();
    mainWindow = new BrowserWindow({
        x: 0,
        y: 0,
        width: mainScreen.workAreaSize.width,
        height: mainScreen.workAreaSize.height,
        resizable: false,
        maximizable: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: true,
            contextIsolation: false // Optional, based on your app requirements
        },
        autoHideMenuBar: true,
        icon: path.join(__dirname, 'favicon.ico')
    });

    // Load the index.html from the 'out' folder
    mainWindow.loadFile(path.join(__dirname, 'out/index.html'));

    // Handle navigation manually for dashboard and other routes
    mainWindow.webContents.on('will-navigate', (event, url) => {
        event.preventDefault();
        const parsedUrl = new URL(url);
        const pathname = parsedUrl.pathname;

        // Routing logic based on the requested pathname
        if (pathname === '/about') {
            mainWindow.loadFile(path.join(__dirname, 'out/about.html'));
        } 
        else if(pathname === '/graph'){
            mainWindow.loadFile(path.join(__dirname, 'out/graph.html'));
        }
        else if(pathname === '/data'){
            mainWindow.loadFile(path.join(__dirname, 'out/data.html'));
        }
        else if(pathname === '/stream'){
            mainWindow.loadFile(path.join(__dirname, 'out/stream.html'));
        }
        else if (pathname.startsWith('/data/')) {
            // Handle routes inside the dashboard folder (e.g., dashboard/settings)
            const subRoute = pathname.replace('/data', '');
            mainWindow.loadFile(path.join(__dirname, `out/data${subRoute}.html`));
        } else {
            // Fallback to the index.html for other routes
            mainWindow.loadFile(path.join(__dirname, 'out/index.html'));
        }
    });

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.on('ready', createWindow);

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', function () {
    if (mainWindow === null) {
        createWindow();
    }
});

