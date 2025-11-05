const express = require('express');
const path = require('path');
const session = require('express-session');
const fs = require('fs');
const { pool } = require('./db-config');
const User = require('./models/UserModel');

const app = express();
const PORT = 3002;

// Configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Regular middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));

// IMPORTANT: Put static file middleware AFTER the Edge detection middleware
// and AFTER the video streaming route to prevent middleware conflicts
app.use((req, res, next) => {
    // Add proper cache control headers for all browsers
    if (req.path.includes('/videos/')) {
        // For video files, use appropriate caching strategy
        res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    } else if (req.headers['user-agent']?.includes('Edg')) {
        // For Edge browser, use standard cache control headers
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
    next();
});

/**
 * Ensure video paths are correctly formatted
 * @param {Array} videos - Array of video objects from database
 * @returns {Array} - Videos with correctly formatted paths
 */
function normalizeVideoPaths(videos) {
    return videos.map(video => {
        // Process video_path
        if (video.video_path) {
            // If path doesn't start with a slash or http, prepend /videos/
            if (!video.video_path.startsWith('/') && !video.video_path.startsWith('http')) {
                // Extract category from category_slug or infer from context
                const category = video.category_slug || 
                                 (video.category_name ? video.category_name.toLowerCase() : 'unknown');
                
                video.video_path = `/videos/${category}/${video.video_path}`;
            }
            // If path starts with slash but doesn't include /videos/
            else if (video.video_path.startsWith('/') && !video.video_path.includes('/videos/')) {
                const pathParts = video.video_path.split('/').filter(Boolean);
                if (pathParts.length >= 2) {
                    // Assume path is like /category/filename.mp4
                    video.video_path = `/videos/${pathParts.join('/')}`;
                }
            }
        }
        
        // Process thumbnail_path similarly
        if (video.thumbnail_path && !video.thumbnail_path.startsWith('/') && !video.thumbnail_path.startsWith('http')) {
            video.thumbnail_path = `/images/thumbnails/${video.thumbnail_path}`;
        }
        
        return video;
    });
}

// Video streaming route - BEFORE the static middleware
app.get('/videos/:category/:filename', (req, res) => {
    const { category, filename } = req.params;
    const filePath = path.join(__dirname, 'public', 'videos', category, filename);
    
    // Log the path for debugging
    console.log(`Streaming video request: ${filePath}`);
    
    // Check file existence
    if (!fs.existsSync(filePath)) {
        console.error('Video not found:', filePath);
        return res.status(404).send('Video not found');
    }
    
    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // Set initial headers (these are critical)
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
    
    // Handle range requests (for video seeking)
    if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        
        // Validate range
        if (start >= fileSize) {
            return res.status(416)
                .setHeader('Content-Range', `bytes */${fileSize}`)
                .end();
        }
        
        // Calculate chunk size
        const chunkSize = (end - start) + 1;
        
        // Set specific headers for partial content
        res.status(206); // Partial content
        res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
        res.setHeader('Content-Length', chunkSize);
        
        // Explicitly log headers being sent
        console.log('Streaming partial content:', { start, end, chunkSize });
        
        // Create and pipe the stream with error handling
        const stream = fs.createReadStream(filePath, { start, end });
        stream.on('error', (err) => {
            console.error('Error streaming video:', err);
            if (!res.headersSent) {
                res.status(500).send('Error streaming video');
            } else {
                res.end();
            }
        });
        
        // Pipe the file stream to the response
        stream.pipe(res);
    } else {
        // Full content response
        res.setHeader('Content-Length', fileSize);
        console.log('Streaming full video, size:', fileSize);
        
        // Create stream with error handling
        const stream = fs.createReadStream(filePath);
        stream.on('error', (err) => {
            console.error('Error streaming video:', err);
            if (!res.headersSent) {
                res.status(500).send('Error streaming video');
            } else {
                res.end();
            }
        });
        
        // Pipe the entire file
        stream.pipe(res);
    }
});

// Static file middleware - AFTER video streaming route
app.use(express.static(path.join(__dirname, 'public')));

// Add a diagnostic route to check MIME types
app.get('/mime-check/:category/:filename', (req, res) => {
    const { category, filename } = req.params;
    const filePath = path.join(__dirname, 'public', 'videos', category, filename);
    
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'File not found' });
    }
    
    res.json({
        file: filePath,
        exists: true,
        contentType: 'video/mp4',
        headers: {
            'Current Content-Type': res.getHeader('Content-Type') || 'Not set yet',
            'Accept-Ranges': res.getHeader('Accept-Ranges') || 'Not set yet'
        },
        note: 'This route helps diagnose MIME type issues'
    });
});

// Routes
app.get('/', async (req, res, next) => {
    try {
        // Get featured cakes (existing code)
        const [featuredCakes] = await pool.query(`SELECT 
              cake_id,
              name,
              description,
              CAST(price AS DECIMAL(10,2)) AS price,
              CASE
                  WHEN image_url IS NULL THEN '/images/placeholder.jpg'
                  WHEN image_url LIKE 'http%' THEN image_url
                  WHEN image_url LIKE '/images/%' THEN image_url
                  ELSE CONCAT('/images/cakes/featuredCakes/', image_url)
              END AS image_url
          FROM cakes 
          WHERE is_available = TRUE 
          LIMIT 4`);
        
        // Get videos for each category
        const [weddingVideo] = await pool.query(`
            SELECT 
                cv.*, 
                c.slug AS category_slug,
                SUBSTRING_INDEX(cv.video_path, '/', -1) AS filename
            FROM category_videos cv
            JOIN categories c ON cv.category_id = c.category_id
            WHERE c.slug = 'wedding'
            ORDER BY cv.upload_date DESC 
            LIMIT 1
        `);
        
        const [birthdayVideo] = await pool.query(`
            SELECT 
                cv.*,
                c.slug AS category_slug
            FROM category_videos cv
            JOIN categories c ON cv.category_id = c.category_id
            WHERE c.slug = 'birthday'
            ORDER BY cv.upload_date DESC 
            LIMIT 1
        `);
        
        const [anniversaryVideo] = await pool.query(`
            SELECT 
                cv.*,
                c.slug AS category_slug
            FROM category_videos cv
            JOIN categories c ON cv.category_id = c.category_id
            WHERE c.slug = 'anniversary'
            ORDER BY cv.upload_date DESC 
            LIMIT 1
        `);
        
        const [cupcakesVideo] = await pool.query(`
            SELECT 
                cv.*,
                c.slug AS category_slug
            FROM category_videos cv
            JOIN categories c ON cv.category_id = c.category_id
            WHERE c.slug = 'cupcakes'
            ORDER BY cv.upload_date DESC 
            LIMIT 1
        `);
        
        // Normalize video paths
        const normalizedWeddingVideo = weddingVideo.length > 0 
            ? normalizeVideoPaths([weddingVideo[0]])[0]
            : null;
            
        const normalizedBirthdayVideo = birthdayVideo.length > 0 
            ? normalizeVideoPaths([birthdayVideo[0]])[0]
            : null;
            
        const normalizedAnniversaryVideo = anniversaryVideo.length > 0 
            ? normalizeVideoPaths([anniversaryVideo[0]])[0]
            : null;
            
        const normalizedCupcakesVideo = cupcakesVideo.length > 0 
            ? normalizeVideoPaths([cupcakesVideo[0]])[0]
            : null;
        
        res.render('home', {
            title: 'Home - Cake Fountain',
            featuredCakes: featuredCakes || [],
            weddingVideo: normalizedWeddingVideo,
            birthdayVideo: normalizedBirthdayVideo,
            anniversaryVideo: normalizedAnniversaryVideo,
            cupcakesVideo: normalizedCupcakesVideo,
            user: req.session.user || null
        });
    } catch (err) {
        console.error(err);
        res.status(500).render('500');
    }
});

// Video routes
app.get('/api/videos/:category', async (req, res) => {
    try {
        const { category } = req.params;
        
        const [videos] = await pool.query(`
            SELECT 
                v.video_id,
                v.title,
                v.description,
                v.video_path,
                v.thumbnail_path,
                v.duration,
                c.name AS category_name,
                c.slug AS category_slug
            FROM category_videos v
            JOIN categories c ON v.category_id = c.category_id
            WHERE c.slug = ?
            ORDER BY v.upload_date DESC
            LIMIT 1
        `, [category]);

        if (videos.length === 0) {
            return res.status(404).json({ error: 'No videos found for this category' });
        }

        // Normalize video paths before sending response
        const normalizedVideo = normalizeVideoPaths([videos[0]])[0];
        res.json(normalizedVideo);
    } catch (error) {
        console.error('Error fetching videos:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/categories/:category', async (req, res) => {
    try {
        const { category } = req.params;
        
        // Get cakes for this category
        const [cakes] = await pool.query(`
            SELECT 
                cake_id,
                name,
                description,
                CAST(price AS DECIMAL(10,2)) AS price,
                CASE
                    WHEN image_url IS NULL THEN '/images/placeholder.jpg'
                    WHEN image_url LIKE 'http%' THEN image_url
                    WHEN image_url LIKE '/images/%' THEN image_url
                    ELSE CONCAT('/images/cakes/', ?, '/', image_url)
                END AS image_url
            FROM cakes 
            WHERE category_id = (SELECT category_id FROM categories WHERE slug = ?)
            AND is_available = TRUE
            LIMIT 3
        `, [category, category]);

        // Get video for this category
        const [videos] = await pool.query(`
            SELECT 
                cv.video_id,
                cv.title,
                cv.description,
                cv.video_path,
                cv.thumbnail_path,
                cv.duration,
                c.slug AS category_slug
            FROM category_videos cv
            JOIN categories c ON cv.category_id = c.category_id
            WHERE c.slug = ?
            ORDER BY cv.upload_date DESC
            LIMIT 1
        `, [category]);

        // Normalize video paths
        const normalizedVideo = videos.length > 0 
            ? normalizeVideoPaths([videos[0]])[0]
            : null;

        res.render('category', {
            title: `${category.charAt(0).toUpperCase() + category.slice(1)} Cakes`,
            cakes: cakes || [],
            video: normalizedVideo,
            user: req.session.user || null
        });
    } catch (error) {
        console.error(`Error loading ${category} category:`, error);
        res.status(500).render('500');
    }
});

// Authentication routes
app.post('/signup', async (req, res) => {
    const { username, email, password, first_name, last_name, phone, address } = req.body;
    const errors = [];

    // Validation
    if (!username || username.length < 3) {
        errors.push({ msg: 'Username must be at least 3 characters' });
    }

    if (!email || !email.includes('@')) {
        errors.push({ msg: 'Please enter a valid email' });
    }

    if (!password || password.length < 6) {
        errors.push({ msg: 'Password must be at least 6 characters' });
    }

    if (!first_name || first_name.length < 2) {
        errors.push({ msg: 'First name is required' });
    }

    if (!phone || phone.length < 10) {
        errors.push({ msg: 'Please enter a valid phone number' });
    }

    if (errors.length > 0) {
        return res.render('auth/signup', {
            title: 'Sign Up',
            formData: req.body,
            errors
        });
    }

    try {
        // Check if email or username already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            errors.push({ msg: 'Email already in use' });
            return res.render('auth/signup', {
                title: 'Sign Up',
                formData: req.body,
                errors
            });
        }

        // Create new user
        const userId = await User.create({
            username,
            email,
            password,
            first_name,
            last_name,
            phone,
            address
        });

        // Redirect to success page with user data
        res.render('auth/signup-success', {
            title: 'Sign Up Successful',
            user: { first_name, email }
        });

    } catch (error) {
        console.error('Signup error:', error);
        errors.push({ msg: 'An error occurred during registration' });
        res.render('auth/signup', {
            title: 'Sign Up',
            formData: req.body,
            errors
        });
    }
});

app.get('/login', (req, res) => {
    res.render('auth/login', { 
        title: 'Log In',
        error: null 
    });
});

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const isValid = await User.verifyPassword(email, password);
        
        if (!isValid) {
            return res.render('auth/login', {
                title: 'Log In',
                error: 'Invalid email or password'
            });
        }

        const user = await User.findByEmail(email);
        req.session.user = {
            id: user.user_id,
            username: user.username,
            email: user.email,
            first_name: user.first_name
        };
        
        // Log session data for debugging
        console.log('User session set:', req.session.user);
        
        // Save session explicitly before redirecting
        req.session.save(err => {
            if (err) {
                console.error('Session save error:', err);
            }
            res.redirect('/');
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.render('auth/login', {
            title: 'Log In',
            error: 'An error occurred during login'
        });
    }
});

app.get('/birthday', (req, res) => {
    res.render('birthday', { 
        title: 'birthday Cakes', 
    });
});
app.get('/wedding', (req, res) => {
    res.render('wedding', { 
        title: 'wedding Cakes', 
    });
});
app.get('/anniversary', (req, res) => {
    res.render('anniversary', { 
        title: 'Anniversary Cakes', 
    });
});
app.get('/cupcakes', (req, res) => {
    res.render('cupcakes', { 
        title: 'CupCakes', 
    });
});

app.get('/cakes', (req, res) => {
    res.render('cakes', { 
        title: 'Cakes', 
    });
});
app.get('/graduation', (req, res) => {
    res.render('graduation', { 
        title: 'graduation Cakes', 
    });
});
app.get('/babyShower', (req, res) => {
    res.render('babyShower', { 
        title: 'babyShower Cakes', 
    });
});




app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Error handlers
app.use((err, req, res, next) => {
    console.error('Server error:', err.stack);
    res.status(500).render('500', { 
        title: 'Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Please try again later',
        user: req.session.user || null
    });
});

app.use((req, res) => {
    res.status(404).render('404', { title: 'Page Not Found' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});