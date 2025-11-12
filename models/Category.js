const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: String,
  slug: String,
  status: String, 
  ordering: Number,
  content: String,
  highlight: {type: Boolean, default: false},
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

module.exports = mongoose.model("Category", categorySchema);