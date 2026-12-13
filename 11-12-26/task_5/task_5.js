const fs = require('fs');
const path = require('path');
const logPath = path.join(__dirname, 'activity.txt');

fs.appendFile(logPath, 'User logged in\n', 'utf8', (err1) => {
  if (err1) {
    console.error('Error appending login entry:', err1.message);
    return;
  }
  console.log('1. Logged: User logged in');

  fs.appendFile(logPath, 'User logged out\n', 'utf8', (err2) => {
    if (err2) {
      console.error('Error appending logout entry:', err2.message);
      return;
    }
    console.log('2. Logged: User logged out');

    fs.readFile(logPath, 'utf8', (readErr, data) => {
      if (readErr) {
        console.error('Error reading activity.txt:', readErr.message);
        return;
      }
      console.log('3. Final activity.txt content:\n' + data);
    });
  });
});