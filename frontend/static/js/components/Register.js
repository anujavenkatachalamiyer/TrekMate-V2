
import { apiRequest } from "../api.js";

export default {
    data() {
        return {
            first_name: "",
            last_name: "",
            email: "",
            username: "",
            password: "",
            phone: "",
            loading: false,
            error: null,
            success: null
        };
    },

    methods: {
        async register() {
            this.loading = true;
            this.error = null;
            this.success = null;

            try {
                await apiRequest("/api/register", {
                    method: "POST",
                    body: {
                        first_name: this.first_name,
                        last_name: this.last_name,
                        email: this.email,
                        username: this.username,
                        password: this.password,
                        phone: this.phone
                    }
                });

                this.success = "Registration successful! Redirecting to login...";

                setTimeout(() => {
                    this.$router.push("/login");
                }, 1500);

            } catch (error) {
                this.error = error.message;

            } finally {
                this.loading = false;
            }
        }
    },

    template: `
        <div class="container py-5">
            <div class="row justify-content-center">
                <div class="col-md-6">
                    <div class="card shadow-sm">
                        <div class="card-body p-4">

                            <h2 class="text-center mb-4">
                                Create Your TrekMate Account
                            </h2>

                            <div v-if="error" class="alert alert-danger">
                                {{ error }}
                            </div>

                            <div v-if="success" class="alert alert-success">
                                {{ success }}
                            </div>

                            <form @submit.prevent="register">

                                <div class="mb-3">
                                    <label class="form-label">First Name</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        v-model="first_name"
                                        required
                                    >
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Last Name</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        v-model="last_name"
                                        required
                                    >
                                </div>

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
                                    <label class="form-label">Username</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        v-model="username"
                                        required
                                    >
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Password</label>
                                    <input
                                        type="password"
                                        class="form-control"
                                        v-model="password"
                                        minlength="5"
                                        required
                                    >
                                    <small class="text-muted">
                                        Minimum 5 characters.
                                    </small>
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">Phone</label>
                                    <input
                                        type="tel"
                                        class="form-control"
                                        v-model="phone"
                                        required
                                    >
                                </div>

                                <button
                                    type="submit"
                                    class="btn btn-primary w-100"
                                    :disabled="loading || success"
                                >
                                    {{ loading ? "Registering..." : "Register" }}
                                </button>

                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
};
