const fs = require('fs');
const path = require('path');
function createFile(fileName, content, callback) {
  const filePath = path.join(__dirname, fileName);
  fs.writeFile(filePath, content, 'utf8', (err) => {
    if (err) return callback(err);
    callback(null);
  });
}

function readFile(fileName, callback) {
  const filePath = path.join(__dirname, fileName);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return callback(err, null);
    callback(null, data);
  });
}

function renameFile(oldName, newName, callback) {
  const oldPath = path.join(__dirname, oldName);
  const newPath = path.join(__dirname, newName);
  fs.rename(oldPath, newPath, (err) => {
    if (err) return callback(err);
    callback(null);
  });
}

function deleteFile(fileName, callback) {
  const filePath = path.join(__dirname, fileName);
  fs.unlink(filePath, (err) => {
    if (err) return callback(err);
    callback(null);
  });
}

module.exports = {
  createFile,
  readFile,
  renameFile,
  deleteFile
};