// Modal controls
const termsModal = document.getElementById("termsModal");
const privacyModal = document.getElementById("privacyModal");
// Get modal elements
const modals = document.querySelectorAll(".modal");

modals.forEach((modal) => {
  modal.addEventListener("click", function (event) {
    // If user clicks directly on the backdrop, close the modal
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });
});

document.getElementById("openTerms").onclick = (e) => {
  e.preventDefault();
  termsModal.style.display = "block";
};

document.getElementById("openPrivacy").onclick = (e) => {
  e.preventDefault();
  privacyModal.style.display = "block";
};

document.getElementById("closeTerms").onclick = () =>
  (termsModal.style.display = "none");
document.getElementById("closePrivacy").onclick = () =>
  (privacyModal.style.display = "none");

window.onclick = (e) => {
  if (e.target === termsModal) termsModal.style.display = "none";
  if (e.target === privacyModal) privacyModal.style.display = "none";
};
