Web Development and Design Project Zoriana Nychkalo - S00289335

## Root & Leaf
Root & Leaf is an online shop prototype for houseplants, pots and plant-care accessories. It was built as a web design and development project to show a complete, responsive storefront, from browsing products to checkout.


## Features

- Home page with a hero banner, category tiles and featured products
- Shop page showing all products, or one category (Plants, Pots, Accessories)
- Product detail pages
- Shopping cart saved in the browser's localStorage, with quantity changes and item removal
- Checkout form (no card details are collected)
- Login and register pages as a prototype
- About and Contact pages
- Custom 404 page
- Responsive layout built with Bootstrap 5 and a custom stylesheet, with responsive images (WebP and JPEG)


## Installation and usage
```
npm install
npm run build
npm start
```
Open http://localhost:3000

## Project structure
```
app.js              Express server, routes and Handlebars setup
data/products.json  Product catalogue
views/              Handlebars templates (pages, layouts, partials)
public/css/         Stylesheet (styles.css)
public/js/          Browser scripts (cart.js, forms.js)
public/images/      Logo, icons, favicons, product and category images
```
## Notes
• Login, register and checkout are a prototype: nothing is stored on a server and no payment is taken.
• All contact details are fictional. 
