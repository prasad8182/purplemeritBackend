const mongoose = require('mongoose')

const registerModel = mongoose.Schema({
    fullname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique:true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    lastlogin: {
        type: Date
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('assessment', registerModel)