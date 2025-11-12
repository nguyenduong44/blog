const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: String,
  status: String, 
  ordering: Number,
  content: String,
  image: String,
  slug: String,
  views: {type: Number, default: 0},
  tags: [{type: String}],

  // Link to other models
  category: {type: mongoose.Schema.Types.ObjectId, ref: "Category"},
  author: {type: mongoose.Schema.Types.ObjectId, ref: "User"},

  // Special Post Boolean
  isTopPost: {type: Boolean, default: false},
  isEditorPick: {type: Boolean, default: false},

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

module.exports = mongoose.model("Item", itemSchema);