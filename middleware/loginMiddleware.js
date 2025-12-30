const jwt = require('jsonwebtoken')

const loginMiddleware = (req, res, next) => {
    const token = req.header('x-token')
    if (!token) {
        return res.status(401).send({
            status: 'failed',
            message: 'No token, authorization denied'
        })
    }

    try {
        const decoded = jwt.verify(token, 'JSONWEBSTRING')
        req.user = decoded.user
        next()
    } catch (err) {
        res.status(401).send({
            status: 'failed',
            message: 'Token is not valid'
        })
    }
}

module.exports = loginMiddleware
