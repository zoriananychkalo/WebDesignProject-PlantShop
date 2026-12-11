// load express
const express = require('express');
// load handlebars
const exphbs = require('express-handlebars');

// instantiate express
const app = express();

const PORT = 3000;

// short selling points, shown in the strip at the top of every page
app.locals.usp = [
  'Free delivery over €50',
  'Health guarantee on every plant',
  'Easy returns',
];

// contact details and opening hours, shown on the contact page
app.locals.contactDetails = {
  address: '12 Garden Street, Sligo, Ireland',
  phone: '+353-71-000-0000',
  email: 'hello@rootandleaf.example',
  hours: [
    { days: 'Monday to Friday', time: '9:00 - 18:00' },
    { days: 'Saturday', time: '10:00 - 16:00' },
    { days: 'Sunday', time: 'Closed' },
  ],
};

// social media links, shown as icons in the footer (icons: public/images/icon-<icon>.svg)
app.locals.social = [
  { name: 'Instagram', url: 'https://www.instagram.com/', icon: 'instagram' },
  { name: 'Facebook', url: 'https://www.facebook.com/', icon: 'facebook' },
  { name: 'YouTube', url: 'https://www.youtube.com/', icon: 'youtube' },
];

// configure express to use handlebars as templating engine
app.engine(
  'hbs',
  exphbs.engine({
    extname: '.hbs',
    // use this layout by default
    defaultLayout: 'default',
    // set location of layouts
    layoutsDir: 'views/layouts',
    // set location of partials - nav, footer, etc
    partialsDir: 'views/partials',
    // helpers are small functions you can call from a template
    // e.g. {{euro price}} turns 12.5 into €12.50
    helpers: {
      euro: (amount) => '€' + Number(amount).toFixed(2),
    },
  })
);

// load the product catalogue from a JSON file
// each product has: id, name, description, price, image, alt
const products = require('./data/products.json');

// group the products by category: [{ name, slug, products }]
const categories = [];
products.forEach((product) => {
  let category = categories.find((c) => c.name === product.category);
  if (!category) {
    category = {
      name: product.category,
      slug: product.category.toLowerCase(),
      products: [],
    };
    categories.push(category);
  }
  category.products.push(product);
});

// the footer shows the categories on every page
app.locals.categories = categories;

// set the view engine to handlebars
app.set('view engine', 'hbs');
// where to find all of the views
app.set('views', 'views');

// where to find static files - css, images, js
app.use(express.static('public'));
app.use('/vendor/bootstrap', express.static('node_modules/bootstrap/dist'));

// shows the 404 page with the given title
function showNotFound(res, title) {
  const head = { title };
  res.status(404).render('404', { head });
}

// home page
app.get('/', (req, res) => {
  const state = { home: true };
  const head = { title: 'Home' };
  // the products marked "featured": true in products.json
  const featured = products.filter((product) => product.featured);
  res.render('index', { state, head, featured });
});

// contact route
app.get('/contact', (req, res) => {
  const state = { contact: true };
  const head = { title: 'Contact' };
  res.render('contact', { state, head });
});

// about route
app.get('/about', (req, res) => {
  const state = { about: true };
  const head = { title: 'About us' };
  res.render('about', { state, head });
});

// login route
app.get('/login', (req, res) => {
  const state = { account: true };
  const head = { title: 'Log in' };
  res.render('login', { state, head });
});

// register route
app.get('/register', (req, res) => {
  const state = { account: true };
  const head = { title: 'Register' };
  res.render('register', { state, head });
});

// shop route - every category with its products
app.get('/shop', (req, res) => {
  const state = { shop: true };
  const head = { title: 'Shop' };
  res.render('shop', { state, head, visibleCategories: categories });
});

// one category, e.g. /shop/plants
app.get('/shop/:slug', (req, res) => {
  const category = categories.find((c) => c.slug === req.params.slug);

  // no category with this slug - show the 404 page
  if (!category) {
    return showNotFound(res, 'Category not found');
  }

  const state = { shop: true };
  const head = { title: category.name };
  res.render('shop', {
    state,
    head,
    visibleCategories: [category],
    singleCategory: true,
  });
});

// product detail route - :id is a route parameter
// e.g. /product/3 gives req.params.id === '3'
app.get('/product/:id', (req, res) => {
  // find the one product whose id matches the URL
  const product = products.find((p) => p.id === req.params.id);

  // no match - show the 404 page
  if (!product) {
    return showNotFound(res, 'Product not found');
  }

  const state = {};
  const head = { title: product.name };
  res.render('product', { state, head, product });
});

// cart route - the page itself is mostly empty;
// public/js/cart.js fills it in from localStorage in the browser
app.get('/cart', (req, res) => {
  const state = { cart: true };
  const head = { title: 'Your cart' };
  res.render('cart', { state, head });
});

// checkout route
app.get('/checkout', (req, res) => {
  const state = { cart: true };
  const head = { title: 'Checkout' };
  res.render('checkout', { state, head });
});

// sends the product list as JSON so cart.js can look up
// names, prices and images for the ids stored in the cart
// this is not rendered, it returns data to the browser
app.get('/api/products', (req, res) => {
  res.json(products);
});

// any other URL - show the 404 page (must come after all other routes)
app.use((req, res) => {
  showNotFound(res, 'Page not found');
});

// start the server
app.listen(PORT, (error) => {
  // error is only set if the server could not start
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Is the app already running in another terminal?`);
    } else {
      console.error('Server failed to start:', error.message);
    }
    process.exit(1); // stop the program with a "failed" exit code
  }

  console.log(`Server is running on http://localhost:${PORT}`);
});