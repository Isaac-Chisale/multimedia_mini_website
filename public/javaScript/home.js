   // Add this to your JS file to verify the structure of your video player
// This should be run before any other initialization code

document.addEventListener('DOMContentLoaded', function() {
    console.log('=== VIDEO PLAYER STRUCTURE CHECK ===');
    
    // Check if the video player exists
    const videoPlayers = document.querySelectorAll('.custom-video-player');
    console.log(`Found ${videoPlayers.length} video players`);
    
    if (videoPlayers.length === 0) {
        console.error('No video players found! Check your class names.');
        return;
    }
    
    // Check each player's structure
    videoPlayers.forEach((player, i) => {
        console.log(`\nChecking player #${i+1}`);
        console.log('Player element:', player);
        
        // Check data attributes
        console.log('data-video:', player.dataset.video);
        console.log('data-poster:', player.dataset.poster);
        
        // Check essential elements
        const video = player.querySelector('video');
        const source = video ? video.querySelector('source') : null;
        const poster = player.querySelector('.video-poster');
        const playButton = poster ? poster.querySelector('.play-button') : null;
        
        console.log('Structure check:');
        console.log('- video element:', !!video);
        console.log('- source element:', !!source);
        console.log('- poster div:', !!poster);
        console.log('- play button:', !!playButton);
        
        // Check if video source is set
        if (source) {
            console.log('Video source:', source.src);
        }
        
        // Check styles and positioning
        if (playButton) {
            const style = window.getComputedStyle(playButton);
            console.log('Play button styles:');
            console.log('- z-index:', style.zIndex);
            console.log('- position:', style.position);
            console.log('- display:', style.display);
            console.log('- pointer-events:', style.pointerEvents);
            
            const rect = playButton.getBoundingClientRect();
            console.log('Play button position:');
            console.log('- top:', rect.top);
            console.log('- left:', rect.left);
            console.log('- width:', rect.width);
            console.log('- height:', rect.height);
        }
    });
    
    console.log('=== END STRUCTURE CHECK ===');
});


// Complete fixed version for your video player

document.addEventListener('DOMContentLoaded', function() {
    // Find all custom video players
    const videoPlayers = document.querySelectorAll('.custom-video-player');
    console.log('Found video players:', videoPlayers.length);
    
    // Create a modal container for the popup video
    const modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.innerHTML = `
        <div class="video-modal-content">
            <span class="close-modal">&times;</span>
            <div class="modal-video-container">
                <video controls playsinline>
                    <source src="" type="video/mp4">
                    <p>Your browser doesn't support HTML5 video.</p>
                </video>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Get modal elements
    const modalVideo = modal.querySelector('video');
    const modalSource = modalVideo.querySelector('source');
    const closeModal = modal.querySelector('.close-modal');
    
    // Close modal function
    const closeVideoModal = () => {
        modal.style.display = 'none';
        modalVideo.pause();
        document.body.style.overflow = 'auto'; // Enable scrolling again
    };
    
    // Close modal when clicking the close button
    closeModal.addEventListener('click', closeVideoModal);
    
    // Close modal when clicking outside the video
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeVideoModal();
        }
    });
    
    // Handle ESC key to close modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            closeVideoModal();
        }
    });
    
    videoPlayers.forEach((player, index) => {
        console.log(`Initializing video player ${index + 1}`);
        
        // Get all the required elements
        const video = player.querySelector('video');
        const source = video ? video.querySelector('source') : null;
        const poster = player.querySelector('.video-poster');
        const playButton = poster ? poster.querySelector('.play-button') : null;
        
        // Check if we found all required elements
        if (!video || !poster || !playButton) {
            console.error('Missing essential elements for video player', {
                video: !!video,
                poster: !!poster,
                playButton: !!playButton
            });
            return; // Skip this player
        }
        
        // CRITICAL FIX 1: Make sure play button is visible and clickable
        playButton.style.zIndex = '1000';
        playButton.style.position = 'absolute';
        playButton.style.pointerEvents = 'auto';
        playButton.style.cursor = 'pointer';
        
        // CRITICAL FIX 2: Ensure proper dimensions and position
        // Make sure it's centered over the poster
        playButton.style.top = '50%';
        playButton.style.left = '50%';
        playButton.style.transform = 'translate(-50%, -50%)';
        playButton.style.width = '60px';
        playButton.style.height = '60px';
        playButton.style.backgroundColor = 'rgba(255, 90, 147, 0.7)';
        playButton.style.borderRadius = '50%';
        playButton.style.display = 'flex';
        playButton.style.alignItems = 'center';
        playButton.style.justifyContent = 'center';
        
        // Get other control elements
        const progressBar = player.querySelector('.progress-bar');
        const progress = progressBar ? progressBar.querySelector('.progress') : null;
        const playPauseBtn = player.querySelector('.play-pause');
        const playIcon = playPauseBtn ? playPauseBtn.querySelector('.play-icon') : null;
        const pauseIcon = playPauseBtn ? playPauseBtn.querySelector('.pause-icon') : null;
        const timeDisplay = player.querySelector('.time-display');
        
        // Load video data from data attributes
        const videoUrl = player.dataset.video;
        const posterUrl = player.dataset.poster;
        
        console.log(`Video URL: ${videoUrl}, Poster URL: ${posterUrl}`);
        
        // Set sources if available
        if (videoUrl && source) {
            source.src = videoUrl;
            console.log('Video source set to:', videoUrl);
            video.load(); // Reload the video
        }
        
        if (posterUrl) {
            const posterImg = poster.querySelector('img');
            if (posterImg) posterImg.src = posterUrl;
        }
        
        // CRITICAL FIX 3: Ensure video is initially hidden but posterframe is visible
        video.style.display = 'none';
        poster.style.display = 'flex';
        
        // CRITICAL FIX 4: Play button click handler - MODIFIED FOR POPUP
        // First, remove any existing click handlers
        const newPlayButton = playButton.cloneNode(true);
        playButton.parentNode.replaceChild(newPlayButton, playButton);
        
        // Add the new click handler
        newPlayButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Play button clicked');
            
            // Open the modal with the video
            if (videoUrl) {
                modalSource.src = videoUrl;
                modalVideo.load();
                
                // Show modal
                modal.style.display = 'flex';
                document.body.style.overflow = 'hidden'; // Prevent scrolling
                
                // Play the video in modal
                modalVideo.play().then(() => {
                    console.log('Modal video started playing successfully');
                }).catch(err => {
                    console.error('Error playing modal video:', err);
                });
            }
            
            return false; // Prevent default and stop propagation
        });
        
        // Fallback: Add click handler to the entire poster area
        poster.addEventListener('click', function(e) {
            console.log('Poster clicked, forwarding to play button');
            // Trigger a click on the new play button
            newPlayButton.click();
        });
        
        // Handle video end in modal
        modalVideo.addEventListener('ended', function() {
            closeVideoModal();
        });
        
        // Keep original player controls for embedded viewing option
        if (playPauseBtn) {
            // Remove any existing click handlers
            const newPlayPauseBtn = playPauseBtn.cloneNode(true);
            playPauseBtn.parentNode.replaceChild(newPlayPauseBtn, playPauseBtn);
            
            // Get references to icons again
            const newPlayIcon = newPlayPauseBtn.querySelector('.play-icon');
            const newPauseIcon = newPlayPauseBtn.querySelector('.pause-icon');
            
            // Add click handler
            newPlayPauseBtn.addEventListener('click', function() {
                if (video.paused) {
                    const playPromise = video.play();
                    if (playPromise !== undefined) {
                        playPromise.then(() => {
                            if (newPauseIcon) newPauseIcon.style.display = 'block';
                            if (newPlayIcon) newPlayIcon.style.display = 'none';
                            player.classList.add('playing');
                        }).catch(err => console.error('Error playing video:', err));
                    }
                } else {
                    video.pause();
                    if (newPauseIcon) newPauseIcon.style.display = 'none';
                    if (newPlayIcon) newPlayIcon.style.display = 'block';
                }
            });
        }
        
        // Keep all other control functionality the same...
        
        // CRITICAL FIX 6: Properly set up the controls visibility
        const videoControls = player.querySelector('.video-controls');
        if (videoControls) {
            // Make controls initially invisible when video is not playing
            videoControls.style.opacity = '0';
            
            // Show controls when video is playing and mouse is over the player
            player.addEventListener('mouseenter', function() {
                if (player.classList.contains('playing')) {
                    videoControls.style.opacity = '1';
                }
            });
            
            player.addEventListener('mouseleave', function() {
                videoControls.style.opacity = '0';
            });
        }
        
        // Update progress bar during playback
        video.addEventListener('timeupdate', function() {
            if (progress && video.duration) {
                const percentage = (video.currentTime / video.duration) * 100;
                progress.style.width = percentage + '%';
                
                // Update time display if it exists
                if (timeDisplay) {
                    const currentMinutes = Math.floor(video.currentTime / 60);
                    const currentSeconds = Math.floor(video.currentTime % 60);
                    const durationMinutes = Math.floor(video.duration / 60);
                    const durationSeconds = Math.floor(video.duration % 60);
                    
                    timeDisplay.textContent = `${currentMinutes}:${currentSeconds < 10 ? '0' : ''}${currentSeconds} / ${durationMinutes}:${durationSeconds < 10 ? '0' : ''}${durationSeconds}`;
                }
            }
        });
        
        // Handle seeking
        if (progressBar) {
            progressBar.addEventListener('click', function(e) {
                const rect = this.getBoundingClientRect();
                const pos = (e.clientX - rect.left) / rect.width;
                video.currentTime = pos * video.duration;
            });
        }
        
        // Handle video end
        video.addEventListener('ended', function() {
            player.classList.remove('playing');
            poster.style.display = 'flex';
            video.style.display = 'none';
            if (pauseIcon) pauseIcon.style.display = 'none';
            if (playIcon) playIcon.style.display = 'block';
        });
        
        // Set up volume control
        const volumeButton = player.querySelector('.volume');
        const volumeIcon = volumeButton ? volumeButton.querySelector('.volume-icon') : null;
        const muteIcon = volumeButton ? volumeButton.querySelector('.mute-icon') : null;
        const volumeSlider = player.querySelector('.volume-slider');
        
        if (volumeButton && volumeSlider) {
            volumeSlider.addEventListener('input', function() {
                video.volume = this.value;
                if (this.value === '0') {
                    if (volumeIcon) volumeIcon.style.display = 'none';
                    if (muteIcon) muteIcon.style.display = 'block';
                } else {
                    if (volumeIcon) volumeIcon.style.display = 'block';
                    if (muteIcon) muteIcon.style.display = 'none';
                }
            });
            
            volumeButton.addEventListener('click', function() {
                if (video.muted) {
                    video.muted = false;
                    if (volumeIcon) volumeIcon.style.display = 'block';
                    if (muteIcon) muteIcon.style.display = 'none';
                } else {
                    video.muted = true;
                    if (volumeIcon) volumeIcon.style.display = 'none';
                    if (muteIcon) muteIcon.style.display = 'block';
                }
            });
        }
        
        // Set up fullscreen button
        const fullscreenButton = player.querySelector('.fullscreen');
        if (fullscreenButton) {
            fullscreenButton.addEventListener('click', function() {
                if (video.requestFullscreen) {
                    video.requestFullscreen();
                } else if (video.webkitRequestFullscreen) { /* Safari */
                    video.webkitRequestFullscreen();
                } else if (video.msRequestFullscreen) { /* IE11 */
                    video.msRequestFullscreen();
                }
            });
        }
    });
});
