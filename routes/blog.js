const { Router } = require('express');
const multer = require('multer');
const path = require('path');

const Blog = require('../models/blog');
const Comment = require('../models/comment');

const router = Router();

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/uploads'));
    },

    filename: function (req, file, cb) {

        const fileName = file.originalname
            .toLowerCase()
            .split(' ')
            .join('-');

        cb(null, `${Date.now()}-${fileName}`);
    },
});

const upload = multer({
    storage: storage,
});

router.get('/add-blog', (req, res) => {

    return res.render('addBlog', {
        user: req.file,
    });
});

router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('createdBy', 'name email profilePic');

        return res.render('blog', {
            user: req.user,
            blog,
            comments: await Comment.find({ blogId: req.params.id }).populate('commentedBy', 'name email profilePic'),
        });
    } catch (error) {
        console.log(error);
        return res.status(500).send('Something went wrong');
    }
});

router.post('/comment/:blogId', async (req, res) => {

    try {
        const comment = await Comment.create({
            content: req.body.content,
            blogId: req.params.blogId,
            commentedBy: req.user._id,
        });
        console.log('Comment added successfully', comment);
        return res.redirect(`/blog/${req.params.blogId}`);
    } catch (error) {
        console.log(error);
        return res.status(500).send('Something went wrong');
    }
});

router.post('/', upload.single('coverImage'),
    async (req, res) => {

        try {
            const { title, content } = req.body;
            const blog = await Blog.create({
                title,
                body: content,
                coverImage: req.file
                    ? `/uploads/${req.file.filename}`
                    : null,
                createdBy: req.user._id,
            });

            console.log('Blog created successfully', blog);

            return res.redirect(`/blog/${blog._id}`);

        } catch (error) {

            console.log(error);

            return res.status(500).send('Something went wrong');
        }
    }
);

module.exports = router;