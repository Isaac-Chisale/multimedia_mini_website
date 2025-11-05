// Save this as directory-check.js and run with: node directory-check.js
const fs = require('fs');
const path = require('path');

// Get the project root directory (where this script is located)
const projectRoot = __dirname;

// Expected video paths based on your database structure
const expectedVideoPaths = [
  path.join(projectRoot, 'public', 'videos', 'wedding', 'wedding-cake-creation.mp4'),
  path.join(projectRoot, 'public', 'videos', 'birthday', 'birthday-cake-design.mp4')
  // Add more expected paths as needed
];

console.log('==========================================');
console.log('VIDEO FILE STRUCTURE VERIFICATION');
console.log('==========================================');

console.log('\nChecking project directory structure:');
console.log(`Project root: ${projectRoot}`);

// Check if public directory exists
const publicDir = path.join(projectRoot, 'public');
const publicExists = fs.existsSync(publicDir);
console.log(`\nPublic directory (${publicDir}): ${publicExists ? 'EXISTS ✓' : 'MISSING ✗'}`);

// Check if videos directory exists
const videosDir = path.join(publicDir, 'videos');
const videosExists = fs.existsSync(videosDir);
console.log(`Videos directory (${videosDir}): ${videosExists ? 'EXISTS ✓' : 'MISSING ✗'}`);

if (videosExists) {
  // List the category directories
  const categories = fs.readdirSync(videosDir).filter(item => 
    fs.statSync(path.join(videosDir, item)).isDirectory()
  );
  
  console.log('\nVideo category directories found:');
  categories.forEach(category => {
    console.log(`- ${category}`);
    
    // List videos in each category
    const categoryPath = path.join(videosDir, category);
    const videos = fs.readdirSync(categoryPath).filter(item => 
      item.endsWith('.mp4') || item.endsWith('.webm') || item.endsWith('.ogv')
    );
    
    if (videos.length > 0) {
      videos.forEach(video => {
        console.log(`  └── ${video}`);
      });
    } else {
      console.log('  └── No video files found in this category');
    }
  });
}

// Check expected video paths
console.log('\nChecking specific video files:');
expectedVideoPaths.forEach(videoPath => {
  const videoExists = fs.existsSync(videoPath);
  const relativePath = videoPath.replace(projectRoot, '').replace(/\\/g, '/');
  console.log(`${relativePath}: ${videoExists ? 'EXISTS ✓' : 'MISSING ✗'}`);
});

console.log('\n==========================================');
console.log('NEXT STEPS:');
console.log('==========================================');
console.log('1. Make sure all video files exist in the correct locations');
console.log('2. Ensure database paths match actual file locations');
console.log('3. Remove duplicate static middleware from app.js');
console.log('4. Restart your server after making changes');
console.log('==========================================');