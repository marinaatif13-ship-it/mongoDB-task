const express = require('express')
require('./db/mongoose')
const userRouter = require('./routers/user')
const expenseRouter = require('./routers/expense')

const app = express()
app.use(express.json())
app.use(userRouter)
app.use(expenseRouter)

app.listen(3000, () => console.log('Server is running on port 3000'))