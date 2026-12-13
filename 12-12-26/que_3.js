const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');
const fileEmitter = new EventEmitter();
const filePath = path.join(__dirname, 'managed-file.txt');
const fileContent = 'File management system log: Initial data written successfully.';
fileEmitter.on('error', (err) => {
  console.error('File Management Error:', err.message);
});
fileEmitter.on('fileCreated', (createdFilePath) => {
  console.log(`Event received: fileCreated (${path.basename(createdFilePath)})`);
  fs.readFile(createdFilePath, 'utf8', (readErr, data) => {
    if (readErr) {
      fileEmitter.emit('error', readErr);
      return;
    }
    console.log('File Contents:', data);
  });
});
fs.writeFile(filePath, fileContent, 'utf8', (writeErr) => {
  if (writeErr) {
    fileEmitter.emit('error', writeErr);
    return;
  }
  console.log('File written successfully.');
  fileEmitter.emit('fileCreated', filePath);
});