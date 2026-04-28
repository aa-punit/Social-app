require('dotenv').config();

const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const postsRouter = require('./routes/posts');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
const uploadsStaticDir = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsStaticDir));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

app.get('/', (req, res) => {
    res.redirect('/posts');
});

app.use('/posts', postsRouter);

// 404 Handler - Catch-all for undefined routes
app.use((req, res, next) => {
    res.status(404).render('error', { 
        error: { status: 404, message: 'Page Not Found' },
        currentPath: ''
    });
});

// General Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    const status = err.status || 500;
    res.status(status).render('error', { 
        error: { status, message: err.message || 'Internal Server Error' },
        currentPath: ''
    });
});

app.listen(PORT, () => {
    console.log(`[${process.env.NODE_ENV || 'development'}] Server is running on ${process.env.APP_URL || `http://localhost:${PORT}`}`);
});
