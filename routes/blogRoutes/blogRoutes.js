const express = require('express');
const router = express.Router();
const { createBlog, updateBlog, deleteBlog, getBlogs, getBlogBySlug, addComment } = require('../../controllers/blogController');
const { uploadBlogImages } = require('../../middleware/upload');
const { authenticate } = require('../../middleware/auth');

router.get('/', getBlogs);
router.get('/:slug', getBlogBySlug);
router.post('/', authenticate, uploadBlogImages, createBlog);
router.put('/:id', authenticate, uploadBlogImages, updateBlog);
router.delete('/:id', authenticate, deleteBlog);
router.post('/:id/comments', addComment);

module.exports = router;