document.addEventListener('DOMContentLoaded', function() {
    // Get the modal
    const imageModal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const captionText = document.getElementById('caption');
    
    // Get all cake images
    const cakeImages = document.querySelectorAll('.cake-image, .featured-image');
    
    // Add click event to each image
    cakeImages.forEach(img => {
        img.addEventListener('click', function() {
            imageModal.style.display = "block";
            
            // Get the background image URL
            const bgImage = this.style.backgroundImage;
            // Extract the URL from the background-image property
            const imageUrl = bgImage.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');
            
            modalImg.src = imageUrl;
            
            // Get the cake name from the nearest cake-details h3
            const cakeName = this.closest('.cake-card')?.querySelector('.cake-details h3')?.textContent || 
                            this.closest('.featured-cake')?.querySelector('h2')?.textContent || '';
            
            captionText.innerHTML = cakeName;
        });
    });
    
    // Get the close button
    const closeModal = document.querySelector('.close-image-modal');
    
    // When the user clicks on (x), close the modal
    closeModal.onclick = function() {
        imageModal.style.display = "none";
    }
    
    // When the user clicks anywhere outside of the modal, close it
    imageModal.onclick = function(event) {
        if (event.target === imageModal) {
            imageModal.style.display = "none";
        }
    }
    
    // Close with ESC key
    document.addEventListener('keydown', function(event) {
        if (event.key === "Escape" && imageModal.style.display === "block") {
            imageModal.style.display = "none";
        }
    });
});


document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM fully loaded and parsed");
    
    // Debug: Log all elements we're trying to access
    const elementsToCheck = [
        'orderModal', 'closeOrderModal', 'cakeSelect', 'cakePrice',
        'summaryName', 'summarySize', 'summaryFlavor', 'summaryDate', 'summaryPrice',
        'cakeSize', 'customFlavor', 'deliveryDate', 'orderForm'
    ];
    
    elementsToCheck.forEach(id => {
        const el = document.getElementById(id);
        console.log(`Element ${id}:`, el ? "Found" : "NOT FOUND");
    });

    // Get all necessary elements
    const orderButtons = document.querySelectorAll('.order-btn');
    const orderModal = document.getElementById('orderModal');
    const closeModalBtn = document.getElementById('closeOrderModal');
    const cakeSelectInput = document.getElementById('cakeSelect');
    const cakePriceInput = document.getElementById('cakePrice');
    
    // Check if essential elements exist
    if (!cakeSelectInput || !cakePriceInput) {
        console.error("Critical form elements are missing!");
        return;
    }

    // Modal summary elements
    const summaryName = document.getElementById('summaryName');
    const summarySize = document.getElementById('summarySize');
    const summaryFlavor = document.getElementById('summaryFlavor');
    const summaryDate = document.getElementById('summaryDate');
    const summaryPrice = document.getElementById('summaryPrice');
    
    // Form elements for real-time updates
    const cakeSizeSelect = document.getElementById('cakeSize');
    const customFlavorSelect = document.getElementById('customFlavor');
    const deliveryDateInput = document.getElementById('deliveryDate');
    
    // Add click event to all order buttons
    orderButtons.forEach(button => {
        button.addEventListener('click', function() {
            const cakeName = this.getAttribute('data-cake');
            const basePrice = this.getAttribute('data-price');
            
            console.log(`Ordering: ${cakeName} at $${basePrice}`);
            
            // Set initial values with null checks
            if (cakeSelectInput) cakeSelectInput.value = cakeName;
            if (cakePriceInput) cakePriceInput.value = '$' + basePrice;
            if (summaryName) summaryName.textContent = cakeName;
            if (summaryPrice) summaryPrice.textContent = '$' + basePrice;
            
            // Initialize other summary fields
            if (summarySize) summarySize.textContent = 'Not selected';
            if (summaryFlavor) summaryFlavor.textContent = 'Standard';
            if (summaryDate) summaryDate.textContent = 'Not selected';
            
            // Show the modal
            if (orderModal) orderModal.style.display = 'block';
        });
    });
    
    // Close modal when clicking the close button
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            if (orderModal) orderModal.style.display = 'none';
        });
    }
    
    // Close modal when clicking outside of it
    window.addEventListener('click', function(event) {
        if (event.target === orderModal) {
            orderModal.style.display = 'none';
        }
    });
    
    // Update summary when form elements change
    if (cakeSizeSelect) cakeSizeSelect.addEventListener('change', updateSummary);
    if (customFlavorSelect) customFlavorSelect.addEventListener('change', updateSummary);
    if (deliveryDateInput) deliveryDateInput.addEventListener('change', updateSummary);
    
    function updateSummary() {
        console.log("Updating order summary...");
        
        // Update size in summary
        if (cakeSizeSelect && summarySize) {
            summarySize.textContent = cakeSizeSelect.options[cakeSizeSelect.selectedIndex].text || 'Not selected';
        }
        
        // Update flavor in summary
        if (customFlavorSelect && summaryFlavor) {
            summaryFlavor.textContent = customFlavorSelect.value ? 
                customFlavorSelect.options[customFlavorSelect.selectedIndex].text : 
                'Standard';
        }
        
        // Update date in summary
        if (deliveryDateInput && summaryDate) {
            summaryDate.textContent = deliveryDateInput.value ? 
                new Date(deliveryDateInput.value).toLocaleDateString() : 
                'Not selected';
        }
        
        // Calculate price based on size
        if (cakePriceInput && summaryPrice && cakeSizeSelect) {
            try {
                const basePrice = parseFloat(cakePriceInput.value.replace('$', '')) || 0;
                let sizeMultiplier = 1;
                
                switch(cakeSizeSelect.value) {
                    case '8inch': sizeMultiplier = 1.3; break;
                    case '10inch': sizeMultiplier = 1.7; break;
                    case '12inch': sizeMultiplier = 2.2; break;
                }
                
                const totalPrice = (basePrice * sizeMultiplier).toFixed(2);
                summaryPrice.textContent = '$' + totalPrice;
            } catch (error) {
                console.error("Error calculating price:", error);
                summaryPrice.textContent = '$0.00';
            }
        }
    }
    
    // Form submission
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your order! We will contact you soon to confirm the details.');
            if (orderModal) orderModal.style.display = 'none';
            this.reset();
        });
    }
    
    // Filter functionality for the cake grid
    const flavorFilter = document.getElementById('flavor');
    const priceFilter = document.getElementById('price');
    const sizeFilter = document.getElementById('size');
    const searchInput = document.getElementById('search');
    const cakesGrid = document.getElementById('cakesGrid');
    const cakeCards = cakesGrid.querySelectorAll('.cake-card');
    
    function filterCakes() {
        const selectedFlavor = flavorFilter.value;
        const selectedPrice = priceFilter.value;
        const selectedSize = sizeFilter.value;
        const searchTerm = searchInput.value.toLowerCase();
        
        cakeCards.forEach(card => {
            const flavor = card.querySelector('.cake-flavor').textContent.toLowerCase();
            const price = card.querySelector('.cake-price').textContent;
            const cardTitle = card.querySelector('h3').textContent.toLowerCase();
            const description = card.querySelector('.cake-description').textContent.toLowerCase();
            
            let showCard = true;
            
            // Filter by flavor
            if (selectedFlavor && !flavor.includes(selectedFlavor.toLowerCase())) {
                showCard = false;
            }
            
            // Filter by price
            if (selectedPrice) {
                const priceValue = parseFloat(price.replace('From $', ''));
                
                switch(selectedPrice) {
                    case 'under30':
                        if (priceValue >= 30) showCard = false;
                        break;
                    case '30to50':
                        if (priceValue < 30 || priceValue > 50) showCard = false;
                        break;
                    case '50to100':
                        if (priceValue < 50 || priceValue > 100) showCard = false;
                        break;
                    case 'over100':
                        if (priceValue <= 100) showCard = false;
                        break;
                }
            }
            
            // Filter by search term
            if (searchTerm && !cardTitle.includes(searchTerm) && !description.includes(searchTerm)) {
                showCard = false;
            }
            
            // Show or hide the card
            card.style.display = showCard ? 'block' : 'none';
        });
    }
    
    // Add event listeners to filters
    flavorFilter.addEventListener('change', filterCakes);
    priceFilter.addEventListener('change', filterCakes);
    sizeFilter.addEventListener('change', filterCakes);
    searchInput.addEventListener('input', filterCakes);
});