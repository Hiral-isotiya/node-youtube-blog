const JWT = require('jsonwebtoken');

const secretKey = '$uperMan@123';

function createTokenForUser(user) {

    const payload = {
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        role: user.role,
    };

    return JWT.sign(payload, secretKey, {
        expiresIn: '1h',
    });
}

function verifyToken(token) {
    try {
        return JWT.verify(token, secretKey);
    } catch (error) {
        throw new Error('Invalid token');
    }
}

module.exports = {
    createTokenForUser,
    verifyToken,
};