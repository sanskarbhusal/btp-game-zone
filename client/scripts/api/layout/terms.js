// Get modals and buttons
  const privacyModal = document.getElementById('privacyModal');
  const termsModal = document.getElementById('termsModal');

  const openPrivacyBtn = document.getElementById('openPrivacy');
  const openTermsBtn = document.getElementById('openTerms');

  const closePrivacyBtn = document.getElementById('closePrivacy');
  const closeTermsBtn = document.getElementById('closeTerms');

  // Open Privacy Policy modal
  openPrivacyBtn.addEventListener('click', function(e) {
    e.preventDefault();
    privacyModal.style.display = 'block';
  });

  // Open Terms & Conditions modal
  openTermsBtn.addEventListener('click', function(e) {
    e.preventDefault();
    termsModal.style.display = 'block';
  });

  // Close Privacy Policy modal
  closePrivacyBtn.addEventListener('click', function() {
    privacyModal.style.display = 'none';
  });

  // Close Terms & Conditions modal
  closeTermsBtn.addEventListener('click', function() {
    termsModal.style.display = 'none';
  });

  // Close modals if click outside modal content
  window.addEventListener('click', function(event) {
    if (event.target === privacyModal) {
      privacyModal.style.display = 'none';
    }
    if (event.target === termsModal) {
      termsModal.style.display = 'none';
    }
  });

