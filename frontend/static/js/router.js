import Home from "./components/Home.js";

// Vue Router loaded from the CDN as a global variable; take the two functions we need
const { createRouter, createWebHashHistory } = VueRouter;

const routes = [
    { path: "/", component: Home },
    // Task 8 adds: /login, /register, /admin, /staff, /dashboard
];

export default createRouter({
    history: createWebHashHistory(),   // URLs look like /#/login, so Flask never sees them
    routes,
});