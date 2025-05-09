// HTML Elements
const HTML_SIDEBAR = document.querySelector("#sidebar");
const HTML_BUTTON_SIDEBAR_DROPDOWN_COLLECTION = document.querySelectorAll(
  ".btn-sidebar-dropdown"
);
const HTML_SIDEBAR_DROPDOWN_LIST_COLLECTION = document.querySelectorAll(
  ".sidebar-dropdown-list"
);
const HTML_BUTTON_SIDEBAR_COLLAPSE_COLLECTION = document.querySelectorAll(
  ".btn-sidebar-collapse"
);
const HTML_SIDEBAR_NAV_LINK_COLLECTION =
  document.querySelectorAll(".sidebar-nav-link");
const HTML_BACKDROP = document.querySelector("#backdrop");
const HTML_GUEST_VIEW_COLLECTION = document.querySelectorAll(".sidebar-guest");
const HTML_LOGGEDIN_VIEW_COLLECTION =
  document.querySelectorAll(".sidebar-loggedin");

// Sidebar dropdown click handler
function sidebarDropdownClickHandler(event) {
  const targetDropdownId = this.getAttribute("data-targetDropdown");

  const targetDropdown = document.getElementById(targetDropdownId);

  if (targetDropdown.classList.contains("active")) {
    targetDropdown.style.maxHeight = "0";
    this.querySelector("img").src =
      "/client/assets/icons/downarrowchevron-icon.svg";
  } else {
    targetDropdown.style.maxHeight = targetDropdown.scrollHeight + "px";
    this.querySelector("img").src =
      "/client/assets/icons/uparrowchevron-icon.svg";
  }

  targetDropdown.classList.toggle("active");
}

// Sidebar collapse handler
function sidebarCollapseHandler(event) {
  if (HTML_SIDEBAR.classList.contains("sidebar-collapsed")) {
    HTML_SIDEBAR.style.left = "0";
    HTML_BACKDROP.style.display = "block";
  } else {
    HTML_SIDEBAR.style.left = `-${HTML_SIDEBAR.scrollWidth + 10}px`;
    HTML_BACKDROP.style.display = "none";
  }
  HTML_SIDEBAR.classList.toggle("sidebar-collapsed");
}

// Add Event Listeners
HTML_BUTTON_SIDEBAR_DROPDOWN_COLLECTION.forEach((element) => {
  element.addEventListener("click", sidebarDropdownClickHandler);
});

HTML_BUTTON_SIDEBAR_COLLAPSE_COLLECTION.forEach((element) => {
  element.addEventListener("click", sidebarCollapseHandler);
});

// Set page view

HTML_SIDEBAR_DROPDOWN_LIST_COLLECTION.forEach((element) => {
  if (element.classList.contains("active")) {
    element.style.maxHeight = element.scrollHeight + "px";
  }
});
HTML_BACKDROP.addEventListener("click", sidebarCollapseHandler);

HTML_SIDEBAR.style.left = `-${HTML_SIDEBAR.scrollWidth + 10}px`;

HTML_SIDEBAR_NAV_LINK_COLLECTION.forEach((element) => {
  if (element.href === location.pathname) {
    this.parentElement.classList.add("active");
  }
});

// Check if the user is logged in

const token = localStorage.getItem("auth-token");
if (token) {
  HTML_LOGGEDIN_VIEW_COLLECTION.forEach((element) => {
    element.style.display = "block";
  });
  HTML_GUEST_VIEW_COLLECTION.forEach((element) => {
    element.style.display = "none";
  });
} else {
  HTML_LOGGEDIN_VIEW_COLLECTION.forEach((element) => {
    element.style.display = "none";
  });
  HTML_GUEST_VIEW_COLLECTION.forEach((element) => {
    element.style.display = "block";
  });
}
