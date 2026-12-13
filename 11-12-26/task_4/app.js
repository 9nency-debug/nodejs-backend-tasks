const { createFile, readFile, renameFile, deleteFile } = require('./fileUtils');

createFile('task.txt', 'Complete Node.js custom module task', (createErr) => {
  if (createErr) {
    console.error('Error creating file:', createErr.message);
    return;
  }
  console.log('1. task.txt created successfully.');

  readFile('task.txt', (readErr, data) => {
    if (readErr) {
      console.error('Error reading file:', readErr.message);
      return;
    }
    console.log('2. File Content:', data);
    renameFile('task.txt', 'completed.txt', (renameErr) => {
      if (renameErr) {
        console.error('Error renaming file:', renameErr.message);
        return;
      }
      console.log('3. Renamed task.txt to completed.txt.');

      deleteFile('completed.txt', (deleteErr) => {
        if (deleteErr) {
          console.error('Error deleting file:', deleteErr.message);
          return;
        }
        console.log('4. completed.txt deleted successfully.');
      });
    });
  });
});