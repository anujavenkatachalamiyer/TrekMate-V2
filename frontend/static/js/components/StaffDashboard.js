export default {
    template: `
        <div class="container py-5">
            <h2>Staff Dashboard</h2>
            <p>Welcome, {{ userName }}</p>
        </div>
    `,

    data() {
        return {
            userName: localStorage.getItem("userName")
        };
    }
};