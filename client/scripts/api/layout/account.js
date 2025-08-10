const modal = document.getElementById("modal");
const modalContent = modal.querySelector(".modal__content");
const loadedFiles = new Set();

const fileMap = {
  "personalinfo.html": { css: "personalinfo.css", js: "personalinfo.js" },
  "changepasswordmodal.html": { css: "changepasswordmodal.css", js: "changepassword.js" },
  "delete-account-modal.html": { css: "delete-account-modal.css", js: "deleteaccount.js" },
};

// Load content from HTML file
async function loadContent(url, selector) {
  try {
    showModal();
        
    const sectionClassname = ["personalInfo__page", "user__form", "modal-overlay"];
    let html;
         
    for (let i = 0; i < sectionClassname.length; i++) {
      if (url.includes(sectionClassname[i])) {
        html = document.getElementById(`${sectionClassname[i]}`).innerHTML;
        break;
      }
    }
         
    if (!html) {
      const response = await fetch(url);
      html = await response.text();
    }
         
    // Extract section
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const section = doc.querySelector(selector);
         
    if (section) {
      modalContent.innerHTML = section.outerHTML;
       
      await loadFiles(url);
       
      // Wait for DOM to be fully ready before initializing
      if(url.includes("changepasswordmodal.html")) {
        console.log("🔄 Loading password modal...");
        
        // Use requestAnimationFrame to ensure DOM is painted
        requestAnimationFrame(() => {
          setTimeout(() => {
            console.log("🎯 Initializing password form...");
            if (typeof window.initPasswordForm === "function") {
              window.initPasswordForm();
            } else {
              console.error("❌ initPasswordForm function not found");
            }
          }, 200);
        });
      }
      
      attachCloseEvent();
    } else {
      throw new Error("Section not found");
    }
       
  } catch (error) {
    console.error("Error loading content:", error);
    attachCloseEvent();
  }
}

// Load associated CSS/JS files
async function loadFiles(url) {
  const files = fileMap[url];
  if (!files) return;
  
  // Load CSS
  if (files.css && !loadedFiles.has(files.css)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "../styles/" + files.css;
    link.setAttribute("data-modal-style", files.css);
    document.head.appendChild(link);
    loadedFiles.add(files.css);
  }
  
  // Load JS
  // if (files.js && !loadedFiles.has(files.js)) {
  //   const script = document.createElement("script");
  //   script.src = "../scripts/api/layout/" + files.js;
  //   script.setAttribute("data-modal-script", files.js);
  //   document.head.appendChild(script);
  //   loadedFiles.add(files.js);
  // }

  if (files.js) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "../scripts/api/layout/" + files.js + "?v=" + Date.now();
      script.setAttribute("data-modal-script", files.js);
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
}
}

function showModal() {
  modal.classList.add("active");
  modalContent.innerHTML = '';
}

function closeModal() {
  if (typeof window.cleanupPasswordForm === "function") {
        window.cleanupPasswordForm();
  }

  modal.classList.remove("active");
  modalContent.innerHTML = '';

  // Remove dynamically added styles/scripts and clear cache
  document.querySelectorAll('link[data-modal-style]').forEach(link => {
    link.remove();
    loadedFiles.delete(link.getAttribute('data-modal-style'));
  });

  document.querySelectorAll('script[data-modal-script]').forEach(script => {
    script.remove();
    loadedFiles.delete(script.getAttribute('data-modal-script'));
  });
}

function attachCloseEvent() {
  modal.querySelector(".modal__close").onclick = closeModal;
}

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".account__card").forEach((card) => {
    card.onclick = function (e) {
      e.preventDefault();
      const url = this.getAttribute("data-url");
      const selector = this.getAttribute("data-section");
      loadContent(url, selector);
    };
  });
  
  modal.onclick = function (e) {
    if (e.target === modal) closeModal();
  };
  
  attachCloseEvent();
});

window.closeModal = closeModal;