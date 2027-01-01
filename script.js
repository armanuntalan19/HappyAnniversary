/* script.js — Cover page only: tap anywhere to open */
function goToPage2() {
  window.location.href = 'my_love.html';
}
document.addEventListener('DOMContentLoaded', () => {
  const stage = document.getElementById('coverStage');
  stage.style.cursor = 'pointer';
  stage.addEventListener('click', goToPage2);
  document.addEventListener('keydown', e => { if (e.key === 'Enter') goToPage2(); });
});
