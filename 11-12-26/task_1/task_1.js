/* Use path.join() and __dirname to construct the path to student.txt. Create the file using fs.writeFile() with the content “Name: Ananya, Course: Node.js”. Once writing succeeds, read it using fs.readFile() and display its content. */

const fs = require('fs');
const path = require('path');
const filePath = path.join(__dirname, 'student.txt');
const content = 'Name: Ananya, Course: Node.js';

fs.writeFile(filePath, content, 'utf8', (writeErr) => {
  if (writeErr) {
    console.error('Error writing to file:', writeErr.message);
    return;
  }
  console.log('student.txt created successfully.');
  fs.readFile(filePath, 'utf8', (readErr, data) => {
    if (readErr) {
      console.error('Error reading file:', readErr.message);
      return;
    }
    console.log('File Content:', data);
  });
});