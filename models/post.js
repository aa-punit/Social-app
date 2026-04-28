const { v4: uuidv4 } = require('uuid');

let posts = [];

class Post {
    static findAll() {
        return posts;
    }

    static findById(id) {
        return posts.find(p => p.id === id);
    }

    static create({ text, imagePath, additionalContent, author }) {
        const newPost = {
            id: uuidv4(),
            text,
            author: author || 'Active User',
            imagePath,
            additionalContent,
            likes: 0,
            timestamp: new Date().toISOString()
        };
        posts.unshift(newPost); // Add to beginning
        return newPost;
    }

    static update(id, { text, imagePath, additionalContent, author }) {
        const index = posts.findIndex(p => p.id === id);
        if (index > -1) {
            posts[index] = { ...posts[index], text, additionalContent };
            if (author) {
                posts[index].author = author;
            }
            if (imagePath) {
                posts[index].imagePath = imagePath;
            }
            return posts[index];
        }
        return null; // Not found
    }

    static delete(id) {
        posts = posts.filter(p => p.id !== id);
    }
    
    static like(id) {
        const post = this.findById(id);
        if (post) {
            post.likes += 1;
            return post;
        }
        return null;
    }

    // Sort by most likes
    static popular() {
        return [...posts].sort((a, b) => b.likes - a.likes);
    }

    // Sort by recent first (we already unshift for findAll this relies on timestamp just in case)
    static trending() {
        return [...posts].sort((a, b) => {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
    }
}

// Add some dummy initial data to demonstrate popular/trending out of the box
Post.create({ 
    text: 'Welcome to the New Social App!', 
    author: 'System Admin',
    imagePath: '', 
    additionalContent: 'This is built with Express!' 
});

module.exports = Post;
