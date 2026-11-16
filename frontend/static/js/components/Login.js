
import { apiRequest } from "../api.js";

export default {
    data() {
        return {
            email: "",
            password: "",
            loading: false,
            error: null
        };
    },

    methods: {
        async login() {
            this.loading = true;
            this.error = null;

            // Clear any previous login before calling Flask-Security.
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            localStorage.removeItem("userName");

            try {
                // Step 1: Login request.
                const loginData = await apiRequest(
                    "/login?include_auth_token",
                    {
                        method: "POST",
                        body: {
                            email: this.email,
                            password: this.password
                        }
                    }
                );

                // Step 2: Extract the Flask-Security token.
                const token =
                    loginData.response?.user?.authentication_token;

                if (!token) {
                    throw new Error("No authentication token received.");
                }

                localStorage.setItem("token", token);

                // Step 3: Get the user's details and roles.
                const userData = await apiRequest("/api/me");
                const roles = userData.roles || [];

                // Step 4: Determine role once.
                let role;

                if (roles.includes("admin")) {
                    role = "admin";
                } else if (roles.includes("staff")) {
                    role = "staff";
                } else if (roles.includes("user")) {
                    role = "user";
                } else {
                    throw new Error("Your account has no recognised role.");
                }

                // Step 5: Save user information.
                localStorage.setItem("role", role);
                localStorage.setItem("userName", userData.name);

                // Step 6: Redirect based on role.
                const destinations = {
                    admin: "/admin",
                    staff: "/staff",
                    user: "/dashboard"
                };

                this.$router.push(destinations[role]);

            } catch (error) {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("userName");

                this.error = error.message;

            } finally {
                this.loading = false;
            }
        }
    },

    template: `
        <div class="container py-5">
            <div class="row justify-content-center">
                <div class="col-md-5">
                    <div class="card shadow-sm">
                        <div class="card-body p-4">

                            <h2 class="text-center mb-4">
                                Login to TrekMate
                            </h2>

                            <div v-if="error" class="alert alert-danger">
                                {{ error }}
                            </div>

                            <form @submit.prevent="login">

                                <div class="mb-3">
                                    <label class="form-label">Email</label>
                                    <input
                                        type="email"
                                        class="form-control"
                                        v-model="email"
                                        required
                                    >
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Password</label>
                                    <input
                                        type="password"
                                        class="form-control"
                                        v-model="password"
                                        required
                                    >
                                </div>

                                <button
                                    type="submit"
                                    class="btn btn-primary w-100"
                                    :disabled="loading"
                                >
                                    {{ loading ? "Logging in..." : "Login" }}
                                </button>

                            </form>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
};
