const prisma = require('../config/db');

function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

exports.createBlog = async (req, res) => {
  const {
    title,
    content,
    author,
    author_role,
    category,
    tags,
    read_time,
    is_featured,
    status,
  } = req.body;

  if (!title || !content || !category) {
    return res.status(400).json({ error: 'title, content and category are required' });
  }

  // Build public URLs from uploaded files
  const baseUrl = `${req.protocol}://${req.get('host')}`;

  const fileUrl = (field) => {
    const f = req.files?.[field]?.[0];
    return f ? `${baseUrl}/uploads/${f.filename}` : null;
  };

  const galleryFiles = req.files?.gallery_images ?? [];
  const galleryUrls = galleryFiles.map(f => `${baseUrl}/uploads/${f.filename}`);

  // Parse JSON fields safely (clients may send them as strings)
  let parsedTags;
  try { parsedTags = tags ? JSON.parse(tags) : undefined; } catch { parsedTags = tags; }

  try {
    const blog = await prisma.blog.create({
      data: {
        title,
        slug: generateSlug(title),
        content,
        author: author || null,
        authorRole: author_role || null,
        authorAvatar: fileUrl('author_avatar'),
        category,
        image: fileUrl('image'),
        coverImage: fileUrl('cover_image'),
        galleryImages: galleryUrls.length ? galleryUrls : undefined,
        tags: parsedTags || undefined,
        readTime: read_time ? parseInt(read_time, 10) : null,
        isFeatured: is_featured === 'true' || is_featured === true,
        status: status || 'draft',
      },
    });

    res.status(201).json({ success: true, message: 'Blog created', data: blog });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, error: 'A blog with that title already exists' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateBlog = async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(400).json({ success: false, error: 'Invalid blog id' });
  }

  const {
    title,
    content,
    author,
    author_role,
    category,
    tags,
    read_time,
    is_featured,
    status,
  } = req.body;

  // Build public URLs from uploaded files (only if new files were sent)
  const baseUrl = `${req.protocol}://${req.get('host')}`;

  const fileUrl = (field) => {
    const f = req.files?.[field]?.[0];
    return f ? `${baseUrl}/uploads/${f.filename}` : undefined; // undefined = don't overwrite
  };

  const galleryFiles = req.files?.gallery_images ?? [];
  const galleryUrls = galleryFiles.length
    ? galleryFiles.map(f => `${baseUrl}/uploads/${f.filename}`)
    : undefined;

  // Parse JSON fields safely
  let parsedTags;
  try { parsedTags = tags ? JSON.parse(tags) : undefined; } catch { parsedTags = tags; }

  // Build only the fields that were actually provided
  const data = {};
  if (title !== undefined) { data.title = title; data.slug = generateSlug(title); }
  if (content !== undefined) data.content = content;
  if (author !== undefined) data.author = author || null;
  if (author_role !== undefined) data.authorRole = author_role || null;
  if (category !== undefined) data.category = category;
  if (parsedTags !== undefined) data.tags = parsedTags;
  if (read_time !== undefined) data.readTime = parseInt(read_time, 10);
  if (is_featured !== undefined) data.isFeatured = is_featured === 'true' || is_featured === true;
  if (status !== undefined) data.status = status;

  const avatarUrl = fileUrl('author_avatar');
  const imageUrl = fileUrl('image');
  const coverUrl = fileUrl('cover_image');
  if (avatarUrl !== undefined) data.authorAvatar = avatarUrl;
  if (imageUrl !== undefined) data.image = imageUrl;
  if (coverUrl !== undefined) data.coverImage = coverUrl;
  if (galleryUrls !== undefined) data.galleryImages = galleryUrls;

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ success: false, error: 'No fields provided to update' });
  }

  try {
    const blog = await prisma.blog.update({
      where: { id },
      data,
    });

    res.json({ success: true, message: 'Blog updated', data: blog });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, error: 'A blog with that title already exists' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getBlogs = async (req, res) => {
  try {
    const blogs = await prisma.blog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { comments: { orderBy: { createdAt: 'desc' } } },
    });
    res.json(
      {
        "success": true,
        "data": blogs
      }
    );
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getBlogBySlug = async (req, res) => {
  const { slug } = req.params;

  try {
    const blog = await prisma.blog.findUnique({
      where: { slug }
    });

    if (!blog) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    res.json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteBlog = async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(400).json({ success: false, error: 'Invalid blog id' });
  }

  try {
    await prisma.blog.delete({ where: { id } });
    res.json({ success: true, message: 'Blog deleted' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.addComment = async (req, res) => {
  const blogId = parseInt(req.params.id, 10);

  if (isNaN(blogId)) {
    return res.status(400).json({ success: false, error: 'Invalid blog id' });
  }

  const { name, email, body } = req.body;

  if (!name || !email || !body) {
    return res.status(400).json({ success: false, error: 'name, email and body are required' });
  }

  try {
    // Ensure the blog exists first
    const blogExists = await prisma.blog.findUnique({ where: { id: blogId } });
    if (!blogExists) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    const comment = await prisma.comment.create({
      data: {
        blogId,
        name,
        email,
        body,
      },
    });

    res.status(201).json({ success: true, message: 'Comment added', data: comment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};