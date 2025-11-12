const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  email: String,
  fullName: String,
  status: String,
  avatar: String,
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  },
  created: {
    user_id: Number,
    user_name: String,
    time: String
  },
  modified: {
    user_id: Number,
    user_name: String,
    time: String
  }
})

module.exports = mongoose.model('Users', userSchema);