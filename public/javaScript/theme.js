// Theme Toggle Functionality
document.addEventListener('DOMContentLoaded', function() {
    const themeToggleBtn = document.getElementById('themeToggle');
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    const toggleText = document.querySelector('.toggle-text');
    
    // Check for saved theme preference or use preferred color scheme
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.body.classList.add('dark-theme');
        updateToggleButton(true);
    }
    
    // Toggle theme when button is clicked
    themeToggleBtn.addEventListener('click', function() {
        const isDarkMode = document.body.classList.toggle('dark-theme');
        updateToggleButton(isDarkMode);
        
        // Save preference to localStorage
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
    
    // Update toggle button appearance
    function updateToggleButton(isDarkMode) {
        if (isDarkMode) {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
            toggleText.textContent = 'Switch to Light Mode';
        } else {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
            toggleText.textContent = 'Switch to Dark Mode';
        }
    }
    
    // Enhanced image previews
    const cakeThumbnails = document.querySelectorAll('.cake-thumbnail');
    
    cakeThumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            const modal = document.getElementById('imageModal');
            const modalImg = document.getElementById('modalImage');
            const captionText = document.getElementById('caption');
            
            modal.style.display = 'block';
            modalImg.src = this.src;
            captionText.innerHTML = this.alt;
        });
    });
    
    // Close the modal
    const closeBtn = document.querySelector('.close-image-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            document.getElementById('imageModal').style.display = 'none';
        });
    }

    // Apply theme to existing elements
    function applyThemeStyles(isDarkMode) {
        // Add more specific elements as needed for styling updates
        const categorySections = document.querySelectorAll('.category-section');
        const featuredCakes = document.querySelector('.featured-cakes');
        const videoContainers = document.querySelectorAll('.video-container');
        
        if (isDarkMode) {
            categorySections.forEach(section => {
                section.style.backgroundColor = 'rgba(45, 45, 45, 0.7)';
            });
            
            if (featuredCakes) {
                featuredCakes.style.backgroundColor = 'var(--background-dark)';
            }
            
            videoContainers.forEach(container => {
                container.style.backgroundColor = 'var(--card-background-dark)';
            });
        } else {
            categorySections.forEach(section => {
                section.style.backgroundColor = '';
            });
            
            if (featuredCakes) {
                featuredCakes.style.backgroundColor = '';
            }
            
            videoContainers.forEach(container => {
                container.style.backgroundColor = '';
            });
        }
    }
    
    // Initial application of theme styles
    applyThemeStyles(document.body.classList.contains('dark-theme'));
    
    // Apply theme styles when theme is toggled
    themeToggleBtn.addEventListener('click', function() {
        applyThemeStyles(document.body.classList.contains('dark-theme'));
    });
});