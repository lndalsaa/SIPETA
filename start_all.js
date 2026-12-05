const { fork } = require('child_process');
const path = require('path');

console.log('\x1b[36m%s\x1b[0m', '==================================================');
console.log('\x1b[36m%s\x1b[0m', '      MEMULAI KEDUA SISTEM SECARA BERSAMAAN');
console.log('\x1b[36m%s\x1b[0m', '==================================================');
console.log('\x1b[32m%s\x1b[0m', '-> Frontend Publik : http://localhost:3000');
console.log('\x1b[33m%s\x1b[0m', '-> Dashboard Admin : http://localhost:8000');
console.log('\x1b[36m%s\x1b[0m', '==================================================\n');

// Start the Public Frontend server
const publicServer = fork(path.join(__dirname, 'publik_frontend', 'server.js'), [], {
  stdio: 'inherit'
});

// Start the Admin Dashboard server
const adminServer = fork(path.join(__dirname, 'admin_dashboard', 'server.js'), [], {
  stdio: 'inherit'
});

// Handle termination gracefully
publicServer.on('close', (code) => {
  console.log(`[System] Frontend Publik terhenti (Exit Code: ${code})`);
  adminServer.kill();
  process.exit(code);
});

adminServer.on('close', (code) => {
  console.log(`[System] Dashboard Admin terhenti (Exit Code: ${code})`);
  publicServer.kill();
  process.exit(code);
});
