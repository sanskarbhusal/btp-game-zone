document.addEventListener('DOMContentLoaded', function() {
    // --------------------------
    // Configuration
    // --------------------------
    const config = {
        images: [
            {
                src: 'assets/img1.jpg',
                gameName: 'Cyber Adventure',
                devName: 'Neon Studios'
            },
            {
                src: 'assets/img2.jpg',
                gameName: 'Space Odyssey',
                devName: 'Galactic Games'
            },
            {
                src: 'assets/img3.jpg',
                gameName: 'Dragon Quest',
                devName: 'Fantasy Forge'
            },
            {
                src: 'assets/img4.jpg',
                gameName: 'Racing Legends',
                devName: 'Speed Devils'
            },
            {
                src: 'assets/img5.jpg',
                gameName: 'Zombie Survival',
                devName: 'Apocalypse Co'
            }
        ],
        autoAdvance: true,
        autoAdvanceInterval: 2000
    };
    
    // --------------------------
    // DOM Elements
    // --------------------------
    const slider = document.querySelector('.slider');
    const dotsContainer = document.querySelector('.dots-container');
    
    // --------------------------
    // State Variables
    // --------------------------
    let slides = [];
    let dots = [];
    let currentIndex = 0;
    let autoAdvanceTimer;
    
    // --------------------------
    // Initialization
    // --------------------------
    function initializeSlider() {
        slider.innerHTML = '';
        dotsContainer.innerHTML = '';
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
        const slide = document.createElement('div');
        const img = document.createElement('img');
        const infoOverlay = document.createElement('div');
        const gameName = document.createElement('h3');
        const devName = document.createElement('p');
        const viewDetailsBtn = document.createElement('button');
        
        img.src = imageData.src;
        img.alt = `${imageData.gameName} cover`;
        
        infoOverlay.classList.add('info-overlay');
        gameName.textContent = imageData.gameName;
        devName.textContent = imageData.devName;
        viewDetailsBtn.textContent = 'View Details';
        viewDetailsBtn.classList.add('view-details-btn');
        
        viewDetailsBtn.addEventListener('click', function() {
            alert(`Viewing details for ${imageData.gameName}`);
        });
        
        infoOverlay.appendChild(gameName);
        infoOverlay.appendChild(devName);
        infoOverlay.appendChild(viewDetailsBtn);
        
        slide.appendChild(img);
        slide.appendChild(infoOverlay);
        slide.classList.add('slide');
        slider.appendChild(slide);
        slides.push(slide);
    }
    
    function createDot(index) {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        dot.dataset.index = index;
        dotsContainer.appendChild(dot);
        dots.push(dot);
        
        dot.addEventListener('click', function() {
            goToSlide(parseInt(this.dataset.index));
        });
    }
    
    // --------------------------
    // Slider Logic
    // --------------------------
    function updateSlider() {
        const leftIndex = (currentIndex - 1 + config.images.length) % config.images.length;
        const rightIndex = (currentIndex + 1) % config.images.length;
        
        resetAllSlides();
        
        positionSlide(leftIndex, 'left-slide');
        positionSlide(currentIndex, 'center-slide');
        positionSlide(rightIndex, 'right-slide');
        
        updateDots();
    }
    
    function resetAllSlides() {
        slides.forEach(slide => {
            slide.style.opacity = '0';
            slide.classList.remove('left-slide', 'center-slide', 'right-slide');
        });
    }
    
    function positionSlide(index, slideClass) {
        slides[index].classList.add(slideClass);
        slides[index].style.opacity = '1';
        
        const infoOverlay = slides[index].querySelector('.info-overlay');
        if (slideClass === 'center-slide') {
            infoOverlay.style.transform = 'translateY(0)';
            infoOverlay.querySelectorAll("p, button").forEach((el) => el.style.opacity = "1.0")
        } else {
            infoOverlay.style.transform = 'translateY(60%)';
            infoOverlay.querySelectorAll("p, button").forEach((el) => el.style.opacity = "0.0")

        }
    }
    
    function updateDots() {
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    // --------------------------
    // Navigation Functions
    // --------------------------
    function nextSlide() {
        currentIndex = (currentIndex + 1) % config.images.length;
        updateSlider();
    }
    
    function prevSlide() {
        currentIndex = (currentIndex - 1 + config.images.length) % config.images.length;
        updateSlider();
    }
    
    function goToSlide(index) {
        if (index >= 0 && index < config.images.length) {
            currentIndex = index;
            updateSlider();
            resetAutoAdvance();
        }
    }
    
    // --------------------------
    // Auto-Advance Functionality
    // --------------------------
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
    
    // --------------------------
    // Event Listeners
    // --------------------------
    slider.addEventListener('mouseenter', stopAutoAdvance);
    slider.addEventListener('mouseleave', () => {
        if (config.autoAdvance) {
            startAutoAdvance();
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            nextSlide();
            resetAutoAdvance();
        } else if (e.key === 'ArrowLeft') {
            prevSlide();
            resetAutoAdvance();
        }
    });
    
    // --------------------------
    // Initialize the Slider
    // --------------------------
    initializeSlider();
});