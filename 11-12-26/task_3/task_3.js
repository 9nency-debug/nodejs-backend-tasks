const fs = require('fs');
const os = require('os');
const path = require('path');
const reportPath = path.join(__dirname, 'system-report.txt');
const totalMemMB = (os.totalmem() / (1024 * 1024)).toFixed(2);
const freeMemMB = (os.freemem() / (1024 * 1024)).toFixed(2);
const reportContent = [
  `Hostname: ${os.hostname()}`,
  `Platform: ${os.platform()}`,
  `CPU Architecture: ${os.arch()}`,
  `Total Memory: ${os.totalmem()} bytes (${totalMemMB} MB)`,
  `Free Memory: ${os.freemem()} bytes (${freeMemMB} MB)`
].join('\n');

fs.writeFile(reportPath, reportContent, 'utf8', (writeErr) => {
  if (writeErr) {
    console.error('Error writing report:', writeErr.message);
    return;
  }
  console.log('1. system-report.txt generated.');

  fs.readFile(reportPath, 'utf8', (readErr, data) => {
    if (readErr) {
      console.error('Error reading report:', readErr.message);
      return;
    }
    console.log('2. System Report:\n' + data);

    fs.unlink(reportPath, (unlinkErr1) => {
      if (unlinkErr1) {
        console.error('Error deleting file:', unlinkErr1.message);
        return;
      }
      console.log('3. system-report.txt deleted successfully.');

      fs.unlink(reportPath, (unlinkErr2) => {
        if (unlinkErr2) {
          console.error(`4. Handled second-delete error [${unlinkErr2.code}]:`, unlinkErr2.message);
          return;
        }
        console.log('4. File deleted again.');
      });
    });
  });
});