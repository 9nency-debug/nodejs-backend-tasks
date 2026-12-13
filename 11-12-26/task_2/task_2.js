const fs = require('fs');
const path = require('path');
const originalPath = path.join(__dirname, 'notes.txt');
const renamedPath = path.join(__dirname, 'node-notes.txt');

fs.writeFile(originalPath, 'Learning JavaScript', 'utf8', (createErr) => {
  if (createErr) {
    console.error('Error creating notes.txt:', createErr.message);
    return;
  }
  console.log('1. Created notes.txt');

  fs.writeFile(originalPath, 'Learning Node.js', 'utf8', (updateErr) => {
    if (updateErr) {
      console.error('Error updating notes.txt:', updateErr.message);
      return;
    }
    console.log('2. Updated content in notes.txt');

    fs.rename(originalPath, renamedPath, (renameErr) => {
      if (renameErr) {
        console.error('Error renaming file:', renameErr.message);
        return;
      }
      console.log('3. Renamed to node-notes.txt');

      fs.readFile(renamedPath, 'utf8', (readErr, data) => {
        if (readErr) {
          console.error('Error reading node-notes.txt:', readErr.message);
          return;
        }

        console.log('4. File Content:', data);
        console.log('   File Name:', path.basename(renamedPath));
        console.log('   Extension:', path.extname(renamedPath));
      });
    });
  });
});