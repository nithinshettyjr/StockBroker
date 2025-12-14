// Authentication utilities

// Hash function (simple for now - in production use bcrypt)
function hashPassword(password) {
    return Buffer.from(password).toString('base64');
}

function verifyPassword(password, hashedPassword) {
    return hashPassword(password) === hashedPassword;
}

module.exports = {
    hashPassword,
    verifyPassword
};
