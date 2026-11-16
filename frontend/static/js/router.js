
import Home from "./components/Home.js";
import Login from "./components/Login.js";
import AdminDashboard from "./components/AdminDashboard.js";
import StaffDashboard from "./components/StaffDashboard.js";
import UserDashboard from "./components/UserDashboard.js";
import Register from "./components/Register.js";

const { createRouter, createWebHashHistory } = VueRouter;

const routes = [
    {
        path: "/",
        component: Home
    },
    {
        path: "/login",
        component: Login
    },
    {
        path: "/register",
        component: Register
    },

    {
        path: "/admin",
        component: AdminDashboard,
        meta: { role: "admin" }
    },
    {
        path: "/staff",
        component: StaffDashboard,
        meta: { role: "staff" }
    },
    {
        path: "/dashboard",
        component: UserDashboard,
        meta: { role: "user" }
    }
];

const router = createRouter({
    history: createWebHashHistory(),
    routes
});

// Check access before navigating to a protected route.
router.beforeEach((to) => {
    const requiredRole = to.meta.role;

    // Public routes do not require authentication.
    if (!requiredRole) {
        return true;
    }

    const token = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role");

    // Redirect to login if the user is not authorised.
    if (!token || savedRole !== requiredRole) {
        return "/login";
    }

    return true;
});

export default router;
