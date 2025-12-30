const monggose = require('mongoose')

const conurl = 'mongodb+srv://prasadbathula9390_db_user:pO4UfhkjcCpJhReA@doctorconnect.nn1pevq.mongodb.net/?appName=DoctorConnect/test'

monggose.connect(conurl)
.then((res)=>{
    console.log('connected')
})
.catch((err)=>{
    console.log(err)
})