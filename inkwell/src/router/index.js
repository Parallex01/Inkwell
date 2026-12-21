import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },

    // () => import(...) means "lazy load": the page's code is only
    // downloaded when someone visits it, which keeps the site fast.
    { path: '/books', name: 'books', component: () => import('@/views/BooksView.vue') },
    {
      path: '/books/:id',
      name: 'book-detail',
      component: () => import('@/views/BookDetailView.vue'),
      props: true, // passes :id to the page as a prop
    },
    { path: '/stationery', name: 'stationery', component: () => import('@/views/StationeryView.vue') },
    { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') },
    { path: '/contact', name: 'contact', component: () => import('@/views/ContactView.vue') },
    { path: '/cart', name: 'cart', component: () => import('@/views/CartView.vue') },

    // Catch-all: any unknown URL shows the 404 page
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
  ],
})
// Browser tab title for each page
const titles = {
  home: 'Books & Stationery',
  books: 'The Library',
  stationery: 'Stationery',
  about: 'Our Story',
  contact: 'Contact',
  cart: 'Your Basket',
  'not-found': 'Page not found',
}

router.afterEach((to) => {
  if (to.name === 'book-detail') return // the book page sets its own title
  const title = titles[to.name]
  document.title = title ? `${title} | Inkwell & Co.` : 'Inkwell & Co.'
})

export default router