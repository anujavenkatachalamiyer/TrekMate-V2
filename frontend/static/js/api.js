async login() {
    this.loading = true;
    this.error = null;

    // Remove previous session before calling /login.
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userName");

    try {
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

        // Continue with token extraction, /api/me and role redirect...
    } catch (error) {
        this.error = error.message;
    } finally {
        this.loading = false;
    }
}