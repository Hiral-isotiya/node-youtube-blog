const { Router } = require('express');
const User = require('../models/user');

const router = Router();

router.get('/signin', (req, res) => {
    res.render('signin');
});

router.get('/signup', (req, res) => {
    res.render('signup');
});

router.post('/signup', async (req, res) => {
    const { fullName, email, password } = req.body;
    await User.create({ name: fullName, email, password });
    return res.redirect('/');
});

router.post('/signin', async (req, res) => {
    const { email, password } = req.body;
    console.log('Signin request received with email and password:', email, password);

    try {
        if (!email || !password) {
            return res.status(400).render('signin', { error: 'Email and password are required' });
        }
        const token = await User.matchPasswordAndGenerateToken(email, password);
        if (!token) return res.status(401).render('signin', { error: 'Invalid credentials' });

        return res.cookie('token', token).redirect('/');
    } catch (error) {
        return res.render("signin", { error: "Invalid credentials" });
    }
});

router.get('/logout', (req, res) => {
    res.clearCookie('token');
    return res.redirect('/');
});

module.exports = router;