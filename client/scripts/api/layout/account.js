const modal = document.getElementById("modal");
const modalContent = modal.querySelector(".modal__content");
const loadedFiles = new Set();

// Load content from HTML file
async function loadContent(url, selector) {
  try {
    showModal();    
    const sectionClassname = ["personalInfo__page", "login", "delete_account"];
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
      await loadFiles(url);
      
      modalContent.innerHTML = '<span class="modal__close">&times;</span>' + section.outerHTML;
      attachCloseEvent();
    } else {
      throw new Error("Section not found");
    }
    
  } catch (error) {
    attachCloseEvent();
  }
}

// Load associated CSS/JS files
async function loadFiles(url) {
  const fileMap = {
    "personalinfo.html": { css: "personalinfo.css", js: "personalinfo.js" },
    "login.html": { css: "login.css", js: "login.js" },
    "delete_account.html": { css: "delete_account.css", js: "delete_account.js" },
  };
  
  const files = fileMap[url];
  if (!files) return;
  
  // Load CSS
  if (files.css && !loadedFiles.has(files.css)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "../styles/" + files.css;
    document.head.appendChild(link);
    loadedFiles.add(files.css);
  }
  
  // Load JS
  if (files.js && !loadedFiles.has(files.js)) {
    const script = document.createElement("script");
    
    script.src = "../scripts/api/layout/" + files.js;
    document.head.appendChild(script);
    loadedFiles.add(files.js);
  }
}

function showModal() {
    
modal.classList.add("active");
  modalContent.innerHTML = '';
}

function closeModal() {
  modal.classList.remove("active");
  modalContent.innerHTML = '';
}

function attachCloseEvent() {
  modal.querySelector(".modal__close").onclick = closeModal;
}

document.addEventListener("DOMContentLoaded", function () {
  // Card click events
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