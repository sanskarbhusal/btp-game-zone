document.addEventListener("DOMContentLoaded", function () {
  const config = {
    images: [
        {
        id: 8,
        src: "./assets/images/feature_graphics/Feature Graphics _ Frogger.png",
        gameName: "Frogger",
        devName: "Nitesh Yadav",
      },
     
      {
         id: 4,
        src: "./assets/images/feature_graphics/Feature Graphics _ Space Invader.png",
        gameName: "Space Invader",
        devName: "Ram Timalsina",
      },
      {
        id: 8,
        src: "./assets/images/feature_graphics/Feature Graphics _ Frogger.png",
        gameName: "Frogger",
        devName: "Nitesh Yadav",
      },
      {
        id: 9,
        src: "./assets/images/feature_graphics/Feature Graphics _ Flappy Bird.png",
        gameName: "Flappy Bird",
        devName: "Saffi Maharjan",
      },
        {
        id: 7,
        src: "./assets/images/feature_graphics/images.jpeg",
        gameName: "Doodle Jump",
        devName: "Saugat Rai",
      },
      
          {
         "id": 2,
        src: "./assets/images/feature_graphics/dino.jpg",
        gameName: "Dino Run",
        devName: "abhishek Timalsina",
      },
      
      

      
      
    ],
    autoAdvance: true,
    autoAdvanceInterval: 4000,
  };

  const slider = document.querySelector(".custom-hero-slider");
  const dotsContainer = document.querySelector(".custom-hero-dots-container");

  let slides = [];
  let dots = [];
  let currentIndex = 0;
  let autoAdvanceTimer;
  let firstSlideChange = false;

  function initializeSlider() {
    slider.innerHTML = "";
    dotsContainer.innerHTML = "";
    slides = [];
    dots = [];

    config.images.forEach((imageData, index) => {
      createSlide(imageData, index);
      createDot(index);
    });

    updateSlider();

    if (config.autoAdvance) {
      startAutoAdvance();
    }
  }

  function createSlide(imageData, index) {
    const slide = document.createElement("div");
    const img = document.createElement("img");
    const infoOverlay = document.createElement("div");
    const gameName = document.createElement("h3");
    const devName = document.createElement("p");
    const viewDetailsBtn = document.createElement("button");

    img.src = imageData.src;
    img.alt = imageData.gameName;

    infoOverlay.classList.add("custom-hero-info-overlay");
    gameName.textContent = imageData.gameName;
    devName.textContent = imageData.devName;
    viewDetailsBtn.textContent = "View Details";
    viewDetailsBtn.classList.add("custom-hero-view-details-btn");

   viewDetailsBtn.addEventListener("click", function () {
  if (imageData.id !== undefined) {
    window.location.href = `./pages/gamedetails.html?id=${imageData.id}`;
  } else {
    console.warn("No ID provided for this game. Cannot redirect to details page.");
  }
});

    infoOverlay.appendChild(gameName);
    infoOverlay.appendChild(devName);
    infoOverlay.appendChild(viewDetailsBtn);

    slide.appendChild(img);
    slide.appendChild(infoOverlay);
    slide.classList.add("custom-hero-slide");
    slider.appendChild(slide);
    slides.push(slide);
  }

  function createDot(index) {
    const dot = document.createElement("div");
    dot.classList.add("custom-hero-dot");
    dot.dataset.index = index;
    dotsContainer.appendChild(dot);
    dots.push(dot);

    dot.addEventListener("click", function () {
      goToSlide(parseInt(this.dataset.index));
    });
  }

  function updateSlider() {
    const leftIndex =
      (currentIndex - 1 + config.images.length) % config.images.length;
    const rightIndex = (currentIndex + 1) % config.images.length;

    resetAllSlides();

    positionSlide(leftIndex, "custom-hero-left-slide");
    positionSlide(currentIndex, "custom-hero-center-slide");
    positionSlide(rightIndex, "custom-hero-right-slide");

    updateDots();
  }

  function resetAllSlides() {
    slides.forEach((slide) => {
      slide.style.opacity = "0";
      slide.style.display = "none";
      slide.classList.remove(
        "custom-hero-left-slide",
        "custom-hero-center-slide",
        "custom-hero-right-slide"
      );
      if (firstSlideChange) {
        slide.classList.remove(
          "animate-bounce-left",
          "animate-bounce-center",
          "animate-bounce-right"
        );
      }
    });
  }

  function positionSlide(index, slideClass) {
    const slide = slides[index];
    slide.classList.add(slideClass);
    slide.style.opacity = "1";
    slide.style.display = "block";

    //adding animation only after 1st slide change
    if (firstSlideChange) {
      if (slideClass === "custom-hero-center-slide") {
        slide.classList.add("animate-bounce-center");
      } else if (slideClass === "custom-hero-left-slide") {
        slide.classList.add("animate-bounce-left");
      } else if (slideClass === "custom-hero-right-slide") {
        slide.classList.add("animate-bounce-right");
      }
    }

    const infoOverlay = slide.querySelector(".custom-hero-info-overlay");
    if (slideClass === "custom-hero-center-slide") {
      infoOverlay.style.transform = "translateY(0)";
      infoOverlay
        .querySelectorAll("p, button")
        .forEach((el) => (el.style.opacity = "1"));
    } else {
      infoOverlay.style.transform = "translateY(60%)";
      infoOverlay
        .querySelectorAll("p, button")
        .forEach((el) => (el.style.opacity = "0"));
    }
  }

  function updateDots() {
    dots.forEach((dot, index) => {
      dot.classList.toggle("custom-hero-active", index === currentIndex);
      dot.style.display = "block";
    });
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % config.images.length;
    firstSlideChange = true;
    updateSlider();
  }

  function prevSlide() {
    currentIndex =
      (currentIndex - 1 + config.images.length) % config.images.length;
    firstSlideChange = true;
    updateSlider();
  }

  function goToSlide(index) {
    if (
      index >= 0 &&
      index < config.images.length &&
      Math.abs(currentIndex - index) === 1
    ) {
      currentIndex = index;
      firstSlideChange = true;
      updateSlider();
      resetAutoAdvance();
    }
  }

  function startAutoAdvance() {
    stopAutoAdvance();
    autoAdvanceTimer = setInterval(nextSlide, config.autoAdvanceInterval);
  }

  function stopAutoAdvance() {
    if (autoAdvanceTimer) {
      clearInterval(autoAdvanceTimer);
    }
  }

  function resetAutoAdvance() {
    if (config.autoAdvance) {
      stopAutoAdvance();
      startAutoAdvance();
    }
  }

  slider.addEventListener("mouseenter", stopAutoAdvance);
  slider.addEventListener("mouseleave", () => {
    if (config.autoAdvance) {
      startAutoAdvance();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      nextSlide();
      resetAutoAdvance();
    } else if (e.key === "ArrowLeft") {
      prevSlide();
      resetAutoAdvance();
    }
  });
  

  initializeSlider();
});

