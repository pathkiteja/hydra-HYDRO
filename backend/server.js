const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const { categories, bottles } = require('./data/bottles');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// CATEGORIES ENDPOINTS
// ============================================

// Get all categories
app.get('/api/categories', (req, res) => {
  res.json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

// Get single category by ID
app.get('/api/categories/:id', (req, res) => {
  const category = categories.find((c) => c.id === req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }
  res.json({
    success: true,
    data: category,
  });
});

// ============================================
// BOTTLES ENDPOINTS
// ============================================

// Get all bottles (with optional filters)
app.get('/api/bottles', (req, res) => {
  const { category, limit, offset, sortBy, order } = req.query;

  let allBottles = [];

  if (category) {
    allBottles = bottles[category] || [];
  } else {
    // Flatten all bottles from all categories
    Object.values(bottles).forEach((categoryBottles) => {
      allBottles = [...allBottles, ...categoryBottles];
    });
  }

  // Sort
  if (sortBy) {
    allBottles.sort((a, b) => {
      if (sortBy === 'price') {
        return order === 'desc' ? b.price - a.price : a.price - b.price;
      }
      if (sortBy === 'rating') {
        return order === 'desc' ? b.rating - a.rating : a.rating - b.rating;
      }
      if (sortBy === 'name') {
        return order === 'desc'
          ? b.name.localeCompare(a.name)
          : a.name.localeCompare(b.name);
      }
      return 0;
    });
  }

  // Pagination
  const startIndex = parseInt(offset) || 0;
  const endIndex = limit ? startIndex + parseInt(limit) : allBottles.length;
  const paginatedBottles = allBottles.slice(startIndex, endIndex);

  res.json({
    success: true,
    count: paginatedBottles.length,
    total: allBottles.length,
    data: paginatedBottles,
  });
});

// Get bottles by category
app.get('/api/bottles/category/:categoryId', (req, res) => {
  const { categoryId } = req.params;
  const { limit, offset, sortBy, order } = req.query;

  let categoryBottles = bottles[categoryId] || [];

  // Sort
  if (sortBy) {
    categoryBottles = [...categoryBottles].sort((a, b) => {
      if (sortBy === 'price') {
        return order === 'desc' ? b.price - a.price : a.price - b.price;
      }
      if (sortBy === 'rating') {
        return order === 'desc' ? b.rating - a.rating : a.rating - b.rating;
      }
      return 0;
    });
  }

  // Pagination
  const startIndex = parseInt(offset) || 0;
  const endIndex = limit ? startIndex + parseInt(limit) : categoryBottles.length;
  const paginatedBottles = categoryBottles.slice(startIndex, endIndex);

  const category = categories.find((c) => c.id === categoryId);

  res.json({
    success: true,
    category: category || { id: categoryId, name: categoryId },
    count: paginatedBottles.length,
    total: categoryBottles.length,
    data: paginatedBottles,
  });
});

// Get single bottle by ID
app.get('/api/bottles/:id', (req, res) => {
  let foundBottle = null;

  Object.values(bottles).forEach((categoryBottles) => {
    const bottle = categoryBottles.find((b) => b.id === req.params.id);
    if (bottle) foundBottle = bottle;
  });

  if (!foundBottle) {
    return res.status(404).json({ success: false, message: 'Bottle not found' });
  }

  res.json({
    success: true,
    data: foundBottle,
  });
});

// Get featured bottles (top rated from each category)
app.get('/api/bottles/featured/all', (req, res) => {
  const featured = [];

  Object.entries(bottles).forEach(([categoryId, categoryBottles]) => {
    // Get top 2 bottles by rating from each category
    const topBottles = [...categoryBottles]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 2);
    featured.push(...topBottles);
  });

  // Shuffle and return random selection
  const shuffled = featured.sort(() => Math.random() - 0.5).slice(0, 20);

  res.json({
    success: true,
    count: shuffled.length,
    data: shuffled,
  });
});

// ============================================
// SEARCH ENDPOINTS
// ============================================

// Search bottles in database
app.get('/api/search', (req, res) => {
  const { q, category, minPrice, maxPrice, minRating } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 2 characters',
    });
  }

  let results = [];
  const searchTerm = q.toLowerCase();

  Object.values(bottles).forEach((categoryBottles) => {
    categoryBottles.forEach((bottle) => {
      const matchesSearch =
        bottle.name.toLowerCase().includes(searchTerm) ||
        bottle.brand.toLowerCase().includes(searchTerm) ||
        bottle.categoryName.toLowerCase().includes(searchTerm) ||
        (bottle.features &&
          bottle.features.some((f) => f.toLowerCase().includes(searchTerm)));

      const matchesCategory = !category || bottle.categoryId === category;
      const matchesMinPrice = !minPrice || bottle.price >= parseFloat(minPrice);
      const matchesMaxPrice = !maxPrice || bottle.price <= parseFloat(maxPrice);
      const matchesRating = !minRating || bottle.rating >= parseFloat(minRating);

      if (
        matchesSearch &&
        matchesCategory &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesRating
      ) {
        results.push(bottle);
      }
    });
  });

  // Sort by relevance (exact matches first, then by rating)
  results.sort((a, b) => {
    const aExact =
      a.name.toLowerCase() === searchTerm ||
      a.brand.toLowerCase() === searchTerm;
    const bExact =
      b.name.toLowerCase() === searchTerm ||
      b.brand.toLowerCase() === searchTerm;

    if (aExact && !bExact) return -1;
    if (!aExact && bExact) return 1;
    return b.rating - a.rating;
  });

  res.json({
    success: true,
    query: q,
    count: results.length,
    data: results,
  });
});

// Search web for bottle information
app.get('/api/search/web', async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 2 characters',
    });
  }

  try {
    // First search our database
    let localResults = [];
    const searchTerm = q.toLowerCase();

    Object.values(bottles).forEach((categoryBottles) => {
      categoryBottles.forEach((bottle) => {
        if (
          bottle.name.toLowerCase().includes(searchTerm) ||
          bottle.brand.toLowerCase().includes(searchTerm)
        ) {
          localResults.push(bottle);
        }
      });
    });

    // Simulate web search results (in production, use a real API like Google Custom Search)
    const webResults = generateWebSearchResults(q);

    res.json({
      success: true,
      query: q,
      localResults: {
        count: localResults.length,
        data: localResults.slice(0, 10),
      },
      webResults: {
        count: webResults.length,
        data: webResults,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Search failed',
      error: error.message,
    });
  }
});

// Helper function to generate web search results
function generateWebSearchResults(query) {
  const searchTerm = query.toLowerCase();

  // Simulate web search results based on query
  const webResults = [
    {
      id: `web-${Date.now()}-1`,
      name: `${query} - Premium Edition`,
      brand: 'Web Result',
      price: Math.floor(Math.random() * 50) + 20,
      rating: (Math.random() * 1 + 4).toFixed(1),
      capacity: `${Math.floor(Math.random() * 20) + 16} oz`,
      description: `Search result for "${query}" - Premium water bottle with advanced features`,
      source: 'Amazon',
      sourceUrl: `https://amazon.com/s?k=${encodeURIComponent(query)}`,
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
      features: ['Search result', 'External product', 'View on retailer'],
    },
    {
      id: `web-${Date.now()}-2`,
      name: `${query} - Sport Series`,
      brand: 'Web Result',
      price: Math.floor(Math.random() * 40) + 15,
      rating: (Math.random() * 1 + 4).toFixed(1),
      capacity: `${Math.floor(Math.random() * 15) + 12} oz`,
      description: `Search result for "${query}" - Sport edition water bottle`,
      source: 'REI',
      sourceUrl: `https://rei.com/search?q=${encodeURIComponent(query)}`,
      image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
      features: ['Search result', 'External product', 'View on retailer'],
    },
    {
      id: `web-${Date.now()}-3`,
      name: `${query} - Eco Collection`,
      brand: 'Web Result',
      price: Math.floor(Math.random() * 60) + 25,
      rating: (Math.random() * 1 + 4).toFixed(1),
      capacity: `${Math.floor(Math.random() * 25) + 20} oz`,
      description: `Search result for "${query}" - Eco-friendly water bottle`,
      source: 'Target',
      sourceUrl: `https://target.com/s?searchTerm=${encodeURIComponent(query)}`,
      image: 'https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?w=400',
      features: ['Search result', 'External product', 'View on retailer'],
    },
  ];

  return webResults;
}

// ============================================
// STATS ENDPOINT
// ============================================

app.get('/api/stats', (req, res) => {
  let totalBottles = 0;
  let totalBrands = new Set();
  let avgRating = 0;
  let priceRange = { min: Infinity, max: 0 };

  Object.values(bottles).forEach((categoryBottles) => {
    totalBottles += categoryBottles.length;
    categoryBottles.forEach((bottle) => {
      totalBrands.add(bottle.brand);
      avgRating += bottle.rating;
      if (bottle.price < priceRange.min) priceRange.min = bottle.price;
      if (bottle.price > priceRange.max) priceRange.max = bottle.price;
    });
  });

  res.json({
    success: true,
    data: {
      totalCategories: categories.length,
      totalBottles,
      totalBrands: totalBrands.size,
      averageRating: (avgRating / totalBottles).toFixed(1),
      priceRange: {
        min: priceRange.min.toFixed(2),
        max: priceRange.max.toFixed(2),
      },
    },
  });
});

// ============================================
// SERVER START
// ============================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║    💧 HYDRO API Server Running                    ║
║                                                   ║
║    Port: ${PORT}                                    ║
║    URL:  http://localhost:${PORT}                   ║
║                                                   ║
║    Endpoints:                                     ║
║    • GET /api/categories                          ║
║    • GET /api/bottles                             ║
║    • GET /api/bottles/category/:id                ║
║    • GET /api/bottles/featured/all                ║
║    • GET /api/search?q=                           ║
║    • GET /api/search/web?q=                       ║
║    • GET /api/stats                               ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

module.exports = app;
