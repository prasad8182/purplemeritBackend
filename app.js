const express = require('express')

require('./dbconfig/dbconfig')
const cors = require('cors')
const registerRouting = require('./router/registerRouting')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/' , registerRouting)

const port= 4000
app.listen(port,()=>{
    console.log(`server started on the ${port} port number`)
})