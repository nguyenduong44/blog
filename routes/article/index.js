const express = require('express');
const router = express.Router();
const Item = require('../../models/Items');
const Category = require('../../models/Category');
const User = require('../../models/User'); 

router.get('/', async (req, res) => {

  const item = await Item.find({});
  const categories = await Category.find({});
  const user = await User.find({})
  
  res.render('article/main', { 
    title: "News",
    layout: "./layouts/article-layout",
    item,
    categories,
    user,
    topPost: [
      { title: "Tin nóng công nghệ 2025", summary: "AI thế hệ mới ra mắt...", image: "https://picsum.photos/800/400?random=1", slug: "tin-nong-1" },
      { title: "Kinh tế thế giới phục hồi", summary: "GDP tăng trưởng mạnh...", image: "https://picsum.photos/800/400?random=2", slug: "tin-nong-2" }
    ],
    recentPosts: [
      { title: "Bài viết 1", image: "https://picsum.photos/400/250?random=3", slug: "bai-viet-1", author: { username: "Admin" }, createdAt: new Date() },
      { title: "Bài viết 2", image: "https://picsum.photos/400/250?random=4", slug: "bai-viet-2", author: { username: "User1" }, createdAt: new Date() }
    ],
    featuredTech: [
      { title: "AI thay đổi thế giới", image: "https://picsum.photos/400/250?random=5", slug: "ai-change", createdAt: new Date() },
      { title: "Chip 2nm đầu tiên", image: "https://picsum.photos/400/250?random=6", slug: "chip-2nm", createdAt: new Date() }
    ],
    editorsPick: [
      { title: "Phỏng vấn CEO Tesla", image: "https://picsum.photos/400/250?random=7", slug: "ceo-tesla" },
      { title: "Startup Việt vươn tầm", image: "https://picsum.photos/400/250?random=8", slug: "startup-vn" },
      { title: "Tương lai giáo dục số", image: "https://picsum.photos/400/250?random=9", slug: "edu-future" }
    ],
    categories: [
      { name: "Technology", slug: "technology", postCount: 12 },
      { name: "Sports", slug: "sports", postCount: 8 },
      { name: "Health", slug: "health", postCount: 6 }
    ],
    popularPosts: [
      { title: "Tin hot 1", slug: "hot-1", image: "https://picsum.photos/100/100?random=10", createdAt: new Date() },
      { title: "Tin hot 2", slug: "hot-2", image: "https://picsum.photos/100/100?random=11", createdAt: new Date() }
    ],
    trendingTags: [
      { name: "AI", slug: "ai" },
      { name: "Startup", slug: "startup" },
      { name: "Crypto", slug: "crypto" },
      { name: "Education", slug: "education" }
    ]
});
});

module.exports = router;