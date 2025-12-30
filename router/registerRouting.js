const express = require('express')
const jwt = require('jsonwebtoken')

const Register = require('../model/registerModel')
const loginMiddleware = require('../middleware/loginMiddleware')

const registerRouting = express.Router()

registerRouting.post('/register', async (req, res) => {
    try {
        const { email } = req.body

        const existingUser = await Register.findOne({ email })
        if (existingUser) {
            return res.send({
                status: 'failed',
                message: 'Email already registered'
            })
        }

        const registerData = new Register(req.body)
        const result = await registerData.save()
        if (result) {
            res.send({ status: 'success', message: 'Registration Successfull' })
        }
        else {
            res.send({ status: 'failed', message: 'Unable to Register' })
        }
    } catch (err) {
        console.log(err)
    }
})

registerRouting.get('/register', async (req, res) => {
    try {
        const result = await Register.find()
        if (result) {
            res.send(result)
        }
        else {
            res.send({ status: 'failed', message: 'unable to fetch the results' })
        }
    } catch (err) {
        res.send(err)
    }
})
registerRouting.get('/register/:rid', async (req, res) => {
    try {
        const rid = req.params.rid
        const result = await Register.findOne({ _id: rid })
        if (result) {
            res.send(result)
        }
        else {
            res.send({ status: 'failed', message: 'unable to fetch the results' })
        }
    } catch (err) {
        res.send(err)
    }
})

registerRouting.delete('/register/:rid', async (req, res) => {
    try {
        const rid = req.params.rid
        const result = await Register.deleteOne({ _id: rid })
        if (result.deletedCount > 0) {
            res.send({ status: 'success', message: 'User Deleted Successfully' })
        }
        else {
            res.send({ status: 'failed', message: 'unable to delete the user' })
        }
    } catch (err) {
        res.send(err)
    }
})

registerRouting.put('/register/:rid', async (req, res) => {
    try {
        const rid = req.params.rid
        const result = await Register.updateOne({ _id: rid }, { $set: req.body })
        if (result) {
            res.send({ status: 'success', message: 'updated successfully' })
        }
        else {
            res.send({ status: 'failed', message: 'unable to update the record' })
        }
    } catch (err) {
        res.send(err)
    }
})

registerRouting.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body
        const exist = await Register.findOne({ email })

        if (!exist) {
            return res.send({ status: 'failed', message: 'User not found' })
        }

        if (exist.status !== 'active') {
            return res.send({
                status: 'failed',
                message: 'Your account is inactive'
            })
        }

        if (exist.password !== password) {
            return res.send({ status: 'failed', message: 'Password Incorrect' })
        }
        exist.lastlogin = new Date()
        await exist.save()

        const payload = {
            user: {
                id: exist._id,
                role: exist.role
            }
        }

        jwt.sign(payload, "JSONWEBSTRING", { expiresIn: "1h" }, (err, token) => {
            if (err) throw err
            res.send({
                status: 'success',
                message: 'Login Successful',
                token: token,
                role: exist.role,
                fullname: exist.fullname,
                userId: exist._id
            })

        })


    } catch (err) {
        res.status(500).send({ status: 'error', message: err.message })
    }
})
registerRouting.get('/admindashboard', loginMiddleware, async (req, res) => {
    try {
        res.send({ status: 'success', message: 'Admin' })
    } catch (err) {
        res.send(err)
    }
})
registerRouting.get('/userdashboard', loginMiddleware, async (req, res) => {
    try {
        res.send({ status: 'success', message: 'Admin' })
    } catch (err) {
        res.send(err)
    }
})

registerRouting.get('/admin/users', loginMiddleware, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const limit = 10
        const skip = (page - 1) * limit

        const users = await Register.find()
            .skip(skip)
            .limit(limit)

        const totalUsers = await Register.countDocuments()

        res.send({
            users,
            totalPages: Math.ceil(totalUsers / limit),
            currentPage: page
        })
    } catch (err) {
        res.status(500).send({ message: err.message })
    }
})

registerRouting.put('/admin/user-status/:id',loginMiddleware, async (req, res) => {
    try {
        const { status } = req.body

        await Register.updateOne(
            { _id: req.params.id },
            { $set: { status } }
        )

        res.send({ status: 'success', message: `User ${status}d successfully` })
    } catch (err) {
        res.status(500).send({ status: 'error', message: err.message })
    }
})

registerRouting.get('/user/profile/:id', async (req, res) => {
    try {
        const user = await Register.findById(req.params.id).select('-password')
        if (!user) {
            return res.send({ status: 'failed', message: 'User not found' })
        }
        res.send({ status: 'success', user })
    } catch (err) {
        res.status(500).send({ status: 'error', message: err.message })
    }
})


registerRouting.put('/user/update/:id', async (req, res) => {
    try {
        const { fullname, email } = req.body

        await Register.updateOne(
            { _id: req.params.id },
            { $set: { fullname, email } }
        )

        res.send({ status: 'success', message: 'Profile updated successfully' })
    } catch (err) {
        res.status(500).send({ status: 'error', message: err.message })
    }
})


registerRouting.put('/user/change-password/:id', async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body

        const user = await Register.findById(req.params.id)

        if (user.password !== oldPassword) {
            return res.send({ status: 'failed', message: 'Old password incorrect' })
        }

        user.password = newPassword
        await user.save()

        res.send({ status: 'success', message: 'Password updated successfully' })
    } catch (err) {
        res.status(500).send({ status: 'error', message: err.message })
    }
})

module.exports = registerRouting