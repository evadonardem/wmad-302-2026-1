# Marketplace App — React Native Capstone Project (Group 7)

Built with React Native, Expo Router, TypeScript, React Native Paper (MD3), and DummyJSON API.

## Features
- Auth: Login (emilys / emilyspass), Registration (POST /users/add), AsyncStorage persistence, Axios 401 token refresh
- Shop: Flash Deals, Category filters, Paginated grid, Debounced Search + Multi-filters + Sort, Product Detail (/product/[id]) with gallery, specs, reviews, share, wishlist
- Cart & Profile: CartContext (useReducer + AsyncStorage), Promo codes (WELCOME10, GROUP7, SAVE20), Checkout (POST /carts/add), Edit Profile (PUT /users/{id}), Order History (GET /carts/user/{id}), Address Book, Dark Mode, ErrorBoundary

## Scripts
- npm install
- npm start
- npm run typecheck
- npm run lint
- npm test -- --coverage
