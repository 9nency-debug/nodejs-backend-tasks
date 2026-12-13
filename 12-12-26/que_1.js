const EventEmitter = require('events');
const userEmitter = new EventEmitter();
userEmitter.on('error', (err) => {
  console.error('Registration Error:', err.message);
});

userEmitter.on('userRegistered', (name, email) => {
  console.log(`[Email Service] Sending welcome email to ${name} (${email})...`);
});

userEmitter.on('userRegistered', (name, email) => {
  console.log(`[Profile Service] Creating profile record for ${name} (${email})...`);
});

userEmitter.on('userRegistered', (name, email) => {
  console.log(`[Admin Alert] New user registered: ${name} <${email}>.`);
});

function registerUser(name, email) {
  if (!name || !email) {
    userEmitter.emit('error', new Error('Both name and email are required.'));
    return;
  }
  console.log(`Processing registration for ${name}...`);
  userEmitter.emit('userRegistered', name, email);
}
registerUser('Ananya', 'ananya@example.com');