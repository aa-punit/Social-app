const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Post = require('../models/post');
const fs = require('fs');

// Vercel's filesystem is read-only — only /tmp is writable
const uploadsDir = process.env.VERCEL
    ? '/tmp/uploads'
    : path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');

try {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
} catch (err) {
    console.warn('Could not create uploads directory:', err.message);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const maxFileSizeMB = parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10);
const upload = multer({
    storage: storage,
    limits: { fileSize: maxFileSizeMB * 1024 * 1024 }
});

router.get('/popular', (req, res) => {
    const posts = Post.popular();
    res.render('posts/popular', { posts, currentPath: '/popular' });
});

router.get('/trending', (req, res) => {
    const posts = Post.trending();
    res.render('posts/trending', { posts, currentPath: '/trending' });
});

router.get('/', (req, res) => {
    const posts = Post.findAll();
    res.render('posts/index', { posts, currentPath: '/' });
});

router.get('/new', (req, res) => {
    res.render('posts/new', { currentPath: '/new' });
});

router.post('/', upload.single('image'), (req, res) => {
    const { text, additionalContent, author } = req.body;
    let imagePath = '';
    if (req.file) {
        imagePath = '/uploads/' + req.file.filename;
    }
    Post.create({ text, imagePath, additionalContent, author });
    res.redirect('/posts');
});

router.get('/:id', (req, res) => {
    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).send('Post not found');
    res.render('posts/show', { post, currentPath: '/show' });
});

router.get('/:id/edit', (req, res) => {
    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).send('Post not found');
    res.render('posts/edit', { post, currentPath: '' });
});

router.put('/:id', upload.single('image'), (req, res) => {
    const { text, additionalContent, author } = req.body;
    let imagePath = null;
    if (req.file) {
        imagePath = '/uploads/' + req.file.filename;
    }
    Post.update(req.params.id, { text, imagePath, additionalContent, author });
    res.redirect(`/posts/${req.params.id}`);
});

router.delete('/:id', (req, res) => {
    const post = Post.findById(req.params.id);
    if(post && post.imagePath) {
        const fullPath = path.join(__dirname, '..', post.imagePath);
        if(fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
        }
    }
    Post.delete(req.params.id);
    res.redirect('/posts');
});

router.post('/:id/like', (req, res) => {
    const post = Post.like(req.params.id);
    if(req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        res.json({ likes: post ? post.likes : 0 });
    } else {
        const referer = req.get('referer');
        res.redirect(referer ? referer : '/posts');
    }
});

module.exports = router;
