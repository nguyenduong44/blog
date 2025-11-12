const Items = require('../models/Items');
const Category = require('../models/Category');

const renderHomepage = async (req, res) => {
  try {
    const recentPosts = Items.find({status: "active"})
      .sort({createdAt: -1})
      .limit(6)
      .populate("author", "username");

    const topPost = Items.find({status: "active", isTopPost: true})
      .limit(4)
      .populate("author", "username");

    res.render("article/main",{
      title: "Homepage",
      layouts: "layouts/article-layout",
      recentPosts,
      topPost
    })
    
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

module.exports = {
  renderHomepage
}