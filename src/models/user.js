const mongoose = require('mongoose')
const validator = require('validator')
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(value) {
      if (!validator.isEmail(value)) throw new Error('Email is invalid')
    }
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(value) {
      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/
      if (!regex.test(value)) {
        throw new Error('Password must contain uppercase, lowercase, number and special character')
      }
    }
  },
  age: {
    type: Number,
    default: 18,
    validate(value) {
      if (value <= 0) throw new Error('Age must be greater than 0')
    }
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(value) {
      if (value < 0) throw new Error('Monthly budget must be >= 0')
    }
  },
  tokens: [{ type: String, required: true }]
})

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcryptjs.hash(this.password, 8)
  }
})

userSchema.statics.findByCredentials = async (email, password) => {
  const user = await User.findOne({ email })
  if (!user) throw new Error('Unable to login')
  const isMatch = await bcryptjs.compare(password, user.password)
  if (!isMatch) throw new Error('Unable to login')
  return user
}

userSchema.methods.generateToken = async function () {
  const token = jwt.sign({ _id: this._id.toString() }, 'mysecretkey')
  this.tokens.push(token)
  await this.save()
  return token
}

userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.tokens
  return obj
}

const User = mongoose.model('User', userSchema)
module.exports = User