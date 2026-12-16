const checkBtn = document.getElementById('checkBtn');
const statusText = document.getElementById('statusText');

if (checkBtn && statusText) {
  checkBtn.addEventListener('click', () => {
    statusText.textContent = 'Client-side JavaScript loaded and executed successfully.';
  });
}