
import { apiRequest } from "../api.js";

export default {
    data() {
        return {
            token: localStorage.getItem("token"),
            userName: localStorage.getItem("userName"),
            role: localStorage.getItem("role")
        };
    },

    computed: {
        dashboardPath() {
            const paths = {
                admin: "/admin",
                staff: "/staff",
                user: "/dashboard"
            };

            return paths[this.role] || "/";
        }
    },

    watch: {
        $route() {
            this.updateAuthState();
        }
    },

    methods: {
        updateAuthState() {
            this.token = localStorage.getItem("token");
            this.userName = localStorage.getItem("userName");
            this.role = localStorage.getItem("role");
        },

        async logout() {
            try {
                await apiRequest("/logout", {
                    method: "POST"
                });
            } catch (error) {
                console.error("Logout request failed:", error.message);
            } finally {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("userName");

                this.updateAuthState();
                this.$router.push("/login");
            }
        }
    },

    template: `
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
            <div class="container">
                <router-link class="navbar-brand" to="/">
                    TrekMate
                </router-link>

                <div class="navbar-nav ms-auto align-items-center">
                    <router-link class="nav-link" to="/">
                        Home
                    </router-link>

                    <template v-if="token">
                        <router-link
                            class="nav-link"
                            :to="dashboardPath"
                        >
                            Dashboard
                        </router-link>

                        <span class="navbar-text text-white me-3">
                            Welcome, {{ userName }}
                        </span>

                        <button
                            class="btn btn-outline-light btn-sm"
                            @click="logout"
                        >
                            Logout
                        </button>
                    </template>

                    <template v-else>
                        <router-link class="nav-link" to="/login">
                            Login
                        </router-link>

                        <router-link class="nav-link" to="/register">
                            Register
                        </router-link>
                    </template>
                </div>
            </div>
        </nav>
    `
};
