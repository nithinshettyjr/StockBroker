// In-memory user storage (replace with database in production)
const registeredUsers = new Map();

class UserModel {
    static create(email, hashedPassword) {
        const user = {
            email: email,
            password: hashedPassword,
            createdAt: new Date()
        };
        registeredUsers.set(email.toLowerCase(), user);
        return user;
    }

    static findByEmail(email) {
        return registeredUsers.get(email.toLowerCase());
    }

    static exists(email) {
        return registeredUsers.has(email.toLowerCase());
    }

    static getAll() {
        return Array.from(registeredUsers.values());
    }
}

module.exports = UserModel;
