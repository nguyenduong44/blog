const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: String,
  status: String, 
  ordering: Number,
  acp: {type: Boolean, default: false},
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
});

module.exports = mongoose.model("Group", groupSchema);