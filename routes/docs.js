const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const User = require('../models/User');

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated' });
    try {
        const user = await User.findById(req.session.userId);
        if (user && (user.isAdmin || user.isOwner || user.isSuperAdmin)) {
            req.user = user;
            next();
        } else {
            res.status(403).json({ error: 'Not authorized' });
        }
    } catch (e) {
        res.status(500).json({ error: 'Server error' });
    }
};

// --- Public Routes ---

// Get all published articles (grouped or flat list)
router.get('/', async (req, res) => {
    try {
        const { category } = req.query;
        let query = { isPublished: true };

        if (category) {
            query.category = category;
        }

        const articles = await Article.find(query)
            .select('title slug category updatedAt view')
            .sort({ category: 1, title: 1 });

        // Group by category if requested
        if (req.query.grouped === 'true') {
            const grouped = articles.reduce((acc, article) => {
                const cat = article.category || 'General';
                if (!acc[cat]) acc[cat] = [];
                acc[cat].push(article);
                return acc;
            }, {});
            return res.json({ success: true, categories: grouped });
        }

        res.json({ success: true, articles });
    } catch (error) {
        console.error('Get docs error:', error);
        res.status(500).json({ error: 'Failed to fetch documentation' });
    }
});

// Get single article by slug
router.get('/:slug', async (req, res) => {
    try {
        const article = await Article.findOne({
            slug: req.params.slug,
            isPublished: true
        });

        if (!article) {
            return res.status(404).json({ error: 'Article not found' });
        }

        // Increment views (fire and forget)
        Article.findByIdAndUpdate(article._id, { $inc: { views: 1 } }).exec();

        res.json({ success: true, article });
    } catch (error) {
        console.error('Get article error:', error);
        res.status(500).json({ error: 'Failed to fetch article' });
    }
});


// --- Admin Routes ---

// Get all articles (including drafts)
router.get('/admin/all', isAdmin, async (req, res) => {
    try {
        const articles = await Article.find().sort({ updatedAt: -1 });
        res.json({ success: true, articles });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch articles' });
    }
});

// Get single article by ID (for editing)
router.get('/admin/:id', isAdmin, async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true, article });
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
});

// Create article
router.post('/', isAdmin, async (req, res) => {
    try {
        const { title, slug, content, category, isPublished } = req.body;

        if (!title || !slug || !content) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const existing = await Article.findOne({ slug });
        if (existing) {
            return res.status(400).json({ error: 'Slug already in use' });
        }

        const article = await Article.create({
            title,
            slug: slug.toLowerCase(),
            content,
            category: category || 'General',
            isPublished: !!isPublished,
            author: req.session.userId
        });

        res.json({ success: true, article });
    } catch (error) {
        console.error('Create article error:', error);
        res.status(500).json({ error: 'Failed to create article' });
    }
});

// Update article
router.put('/:id', isAdmin, async (req, res) => {
    try {
        const { title, slug, content, category, isPublished } = req.body;

        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ error: 'Not found' });

        if (title) article.title = title;
        if (slug) {
            const existing = await Article.findOne({ slug, _id: { $ne: article._id } });
            if (existing) return res.status(400).json({ error: 'Slug in use' });
            article.slug = slug.toLowerCase();
        }
        if (content) article.content = content;
        if (category) article.category = category;
        if (isPublished !== undefined) article.isPublished = !!isPublished;

        await article.save();
        res.json({ success: true, article });
    } catch (error) {
        console.error('Update article error:', error);
        res.status(500).json({ error: 'Failed to update article' });
    }
});

// Delete article
router.delete('/:id', isAdmin, async (req, res) => {
    try {
        await Article.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete' });
    }
});

module.exports = router;
