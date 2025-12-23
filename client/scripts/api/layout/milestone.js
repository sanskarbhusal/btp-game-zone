const viewAllBtn = document.getElementById('view-all-button');
const closeBtn = document.getElementById('close-btn');
const modalOverlay = document.getElementById('modal-overlay');

viewAllBtn.onclick = function() {
  console.log('View All button clicked');
}

viewAllBtn.addEventListener('click', () => {
  modalOverlay.classList.add('active');
});

closeBtn.addEventListener('click', () => {
  modalOverlay.classList.remove('active');
});

modalOverlay.addEventListener('click', (event) => {
  if (event.target === modalOverlay) {
    modalOverlay.classList.remove('active');
  }
});