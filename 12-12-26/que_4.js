const EventEmitter = require('events');
const authEmitter = new EventEmitter();
authEmitter.on('error', (err) => {
  console.error('Login Error:', err.message);
});
authEmitter.once('login', (username) => {
  console.log(`[One-Time Setup] Welcome, ${username}! Initializing user session...`);
});
authEmitter.on('login', (username) => {
  console.log(`[Activity Log] ${username} logged in.`);
});
function loginUser(username) {
  if (!username) {
    authEmitter.emit('error', new Error('Username is required to log in.'));
    return;
  }
  authEmitter.emit('login', username);
}
// console.log('--- Emission 1 ---');
loginUser('Ananya');
// console.log('\n--- Emission 2 ---');
loginUser('Ananya');
// console.log('\n--- Emission 3 ---');
loginUser('Ananya');