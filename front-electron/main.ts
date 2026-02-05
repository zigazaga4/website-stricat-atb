import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'node:path';
import http from 'node:http';
import { exec } from 'node:child_process';
import started from 'electron-squirrel-startup';

// OAuth callback server configuration
// Start with a random port in the 50000-59999 range to avoid conflicts
let oauthCallbackPort = 50000 + Math.floor(Math.random() * 10000);
let oauthServer: http.Server | null = null;

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// Allow running as root (for development environments)
app.commandLine.appendSwitch('no-sandbox');

// Store the main window reference for sending OAuth callbacks
let mainWindow: BrowserWindow | null = null;

// Start local HTTP server for OAuth callback
const startOAuthCallbackServer = () => {
  if (oauthServer) {
    console.log('OAuth callback server already running');
    return; // Server already running
  }

  console.log('Starting OAuth callback server...');

  oauthServer = http.createServer((req, res) => {
    const url = req.url || '';
    console.log('OAuth callback server received request:', url);

    // Handle the callback endpoint - serve HTML that extracts fragment and posts tokens
    if (url.startsWith('/google-auth')) {
      console.log('Serving OAuth callback HTML page');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <!DOCTYPE html>
        <html>
          <head><title>Authentication</title></head>
          <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #1a1a2e; color: #eee;">
            <div style="text-align: center;">
              <h1 id="title">Authenticating...</h1>
              <p id="message">Please wait...</p>
            </div>
            <script>
              console.log('OAuth callback page loaded');
              console.log('Hash:', window.location.hash);
              console.log('Full URL:', window.location.href);

              // Extract the hash fragment (contains access_token, refresh_token)
              const hash = window.location.hash;
              if (hash && hash.length > 1) {
                console.log('Sending tokens to callback endpoint...');
                // Send the tokens to the callback endpoint
                fetch('/oauth-callback-tokens' + hash.replace('#', '?'))
                  .then(() => {
                    document.querySelector('h1').textContent = 'Authentication Successful';
                    document.querySelector('p').textContent = 'You can close this window and return to the application.';
                    setTimeout(() => window.close(), 1500);
                  })
                  .catch(err => {
                    document.querySelector('h1').textContent = 'Authentication Failed';
                    document.querySelector('p').textContent = err.message;
                  });
              } else {
                console.log('No hash fragment found');
                document.getElementById('title').textContent = 'Authentication Failed';
                document.getElementById('message').textContent = 'No authentication data received. Hash: ' + hash;
              }
            </script>
          </body>
        </html>
      `);
      return;
    }

    // Handle the tokens callback from the client-side script
    if (url.startsWith('/oauth-callback-tokens')) {
      const fullUrl = `http://localhost:${oauthCallbackPort}/google-auth#${url.split('?')[1] || ''}`;
      console.log('Google OAuth callback received with tokens');

      // Send the URL to the renderer process
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('google-oauth-callback', fullUrl);

        // Bring the window to focus
        if (mainWindow.isMinimized()) {
          mainWindow.restore();
        }
        mainWindow.focus();
      }

      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('OK');
      return;
    }

    // Handle SnapTrade callback - redirect from browser after brokerage connection
    if (url.startsWith('/snaptrade-callback')) {
      console.log('[MAIN] SnapTrade callback received:', url);

      // Parse query parameters from the URL
      const urlObj = new URL(url, `http://localhost:${oauthCallbackPort}`);
      const status = urlObj.searchParams.get('status');
      const authorizationId = urlObj.searchParams.get('authorizationId');
      const errorCode = urlObj.searchParams.get('errorCode');
      const statusCode = urlObj.searchParams.get('statusCode');
      const detail = urlObj.searchParams.get('detail');

      console.log('[MAIN] SnapTrade callback params:', { status, authorizationId, errorCode, statusCode, detail });

      // Determine if connection was successful
      const isSuccess = status === 'SUCCESS' || (!status && !errorCode);
      const isError = status === 'ERROR' || errorCode;

      // Send callback event to renderer process with status info
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('snaptrade-callback', {
          success: isSuccess && !isError,
          status,
          authorizationId,
          errorCode,
          statusCode,
          detail,
        });

        // Bring the window to focus
        if (mainWindow.isMinimized()) {
          mainWindow.restore();
        }
        mainWindow.focus();
      }

      // Serve appropriate page to browser based on result
      res.writeHead(200, { 'Content-Type': 'text/html' });

      if (isError) {
        // Error page
        const errorMessage = detail || errorCode || 'Connection failed';
        res.end(`
          <!DOCTYPE html>
          <html>
            <head><title>Connection Failed</title></head>
            <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #1a1a2e; color: #eee;">
              <div style="text-align: center;">
                <h1 style="color: #ff6b6b;">Brokerage Connection Failed</h1>
                <p>${errorMessage}</p>
                <p style="color: #888; font-size: 14px;">Error code: ${errorCode || 'N/A'}</p>
                <p>Please close this window and try again.</p>
                <script>setTimeout(() => window.close(), 5000);</script>
              </div>
            </body>
          </html>
        `);
      } else {
        // Success page
        res.end(`
          <!DOCTYPE html>
          <html>
            <head><title>Brokerage Connected</title></head>
            <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #1a1a2e; color: #eee;">
              <div style="text-align: center;">
                <h1 style="color: #4ade80;">Brokerage Connected Successfully</h1>
                <p>You can close this window and return to the application.</p>
                <script>setTimeout(() => window.close(), 2000);</script>
              </div>
            </body>
          </html>
        `);
      }
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  // Try to start server, retry with different port if in use
  const tryListen = (port: number, attempts: number = 0) => {
    if (attempts > 10) {
      console.error('[MAIN] Failed to find available port after 10 attempts');
      return;
    }

    oauthCallbackPort = port;

    oauthServer!.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`[MAIN] Port ${port} in use, trying ${port + 1}...`);
        tryListen(port + 1, attempts + 1);
      } else {
        console.error('[MAIN] OAuth server error:', err.code, err.message);
      }
    });

    oauthServer!.listen(port, '127.0.0.1', () => {
      console.log(`[MAIN] OAuth callback server listening on http://127.0.0.1:${port}`);
    });
  };

  tryListen(oauthCallbackPort);
};

// Handle the protocol on Windows/Linux (single instance lock)
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  // Another instance is already running, quit this one
  app.quit();
} else {
  // Handle second instance launch
  app.on('second-instance', () => {
    // Focus the main window
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });
}

const createWindow = () => {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true, // Enable webview for embedding external content (ArticleModal)
      webSecurity: false, // Allow cross-origin requests (needed for TradingView on macOS)
    },
  });

  // Log loading info for debugging
  console.log('App packaged:', app.isPackaged);
  console.log('__dirname:', __dirname);

  // Load the app - use dev server in development, file in production
  if (!app.isPackaged && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else if (!app.isPackaged && typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined') {
    // Electron Forge dev mode
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else if (!app.isPackaged && typeof MAIN_WINDOW_VITE_NAME !== 'undefined') {
    // Electron Forge production preview
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  } else {
    // Electron Builder production mode
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }

  // Log when page finishes loading
  mainWindow.webContents.on('did-finish-load', () => {
    console.log('Page finished loading');
  });

  // Log any errors
  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
  });

  // Handle window close
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open the DevTools.
  mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', () => {
  console.log('[MAIN] App ready, creating window and starting OAuth server...');
  createWindow();
  startOAuthCallbackServer();
  console.log('[MAIN] Initialization complete');
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handler for opening external URLs in system browser
ipcMain.handle('open-external', async (_event, url: string) => {
  console.log('[MAIN] Opening external URL:', url);
  try {
    await shell.openExternal(url);
  } catch (error) {
    console.error('[MAIN] shell.openExternal failed, trying xdg-open:', error);
    // Fallback for Linux: use xdg-open directly
    exec(`xdg-open "${url}"`, (err) => {
      if (err) {
        console.error('[MAIN] xdg-open also failed:', err);
      }
    });
  }
});

// IPC handler for opening article URL in a new Electron window
ipcMain.handle('open-article-window', async (_event, url: string, title: string) => {
  console.log('[MAIN] Opening article window:', url);

  const articleWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    title: title || 'Article',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load the URL directly in the new window
  articleWindow.loadURL(url);

  // Focus the new window
  articleWindow.focus();
});

// IPC handler to get the OAuth callback port (needed by renderer for redirect URL)
ipcMain.handle('get-oauth-port', () => {
  return oauthCallbackPort;
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
