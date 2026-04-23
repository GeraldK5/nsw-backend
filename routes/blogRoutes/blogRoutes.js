const express = require('express');
const router = express.Router();
const { createBlog, updateBlog, deleteBlog, getBlogs, getBlogBySlug, addComment } = require('../../controllers/blogController');
const { uploadBlogImages } = require('../../middleware/upload');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

router.get('/', getBlogs);
router.get('/:slug', getBlogBySlug);
router.post('/', authenticate, uploadBlogImages, authorizeRoles('admin'), createBlog);
router.put('/:id', authenticate, uploadBlogImages, authorizeRoles('admin'), updateBlog);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteBlog);
router.post('/:id/comments', addComment);

module.exports = router;