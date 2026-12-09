
import { apiRequest } from "../api.js";

export default {
    data() {
        return {
            userName: localStorage.getItem("userName"),
            bookings: [],
            loading: true,
            error: null,
            cancelLoading: null
        };
    },

    async mounted() {
        await this.loadBookings();
    },

    methods: {
        // Fetch the user's booking history
        async loadBookings() {
            this.loading = true;
            this.error = null;

            try {
                this.bookings = await apiRequest("/api/bookings");
            } catch (error) {
                this.error = error.message;
            } finally {
                this.loading = false;
            }
        },

        // Cancel a booking
        async cancelBooking(bookingId) {
            if (!confirm("Cancel this booking?")) {
                return;
            }

            this.cancelLoading = bookingId;
            this.error = null;

            try {
                await apiRequest(
                    `/api/bookings/${bookingId}/cancel`,
                    {
                        method: "POST"
                    }
                );

                // Refresh booking history
                await this.loadBookings();

            } catch (error) {
                this.error = error.message;
            } finally {
                this.cancelLoading = null;
            }
        },

        // Bootstrap badge styling based on status
        statusClass(status) {
            return {
                "bg-success": status === "Booked",
                "bg-secondary": status === "Cancelled",
                "bg-info text-dark": status === "Completed"
            };
        }
    },

    template: `
        <div class="container py-5">

            <h2>Trekker Dashboard</h2>
            <p>Welcome, {{ userName }}</p>

            <hr>

            <h4 class="mb-3">My Bookings</h4>

            <!-- Loading -->
            <div v-if="loading" class="text-center">
                Loading bookings...
            </div>

            <!-- Error -->
            <div v-else-if="error" class="alert alert-danger">
                {{ error }}
            </div>

            <!-- No bookings -->
            <div v-else-if="bookings.length === 0"
                 class="alert alert-info">
                You have no bookings yet.
            </div>

            <!-- Booking history table -->
            <div v-else class="table-responsive">

                <table class="table table-striped table-bordered">

                    <thead class="table-light">
                        <tr>
                            <th>Trek</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                            <th>Participants</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="b in bookings" :key="b.id">

                            <td>{{ b.trek_name }}</td>

                            <td>{{ b.start_date }}</td>

                            <td>{{ b.end_date }}</td>

                            <td>{{ b.participants }}</td>

                            <td>
                                <span
                                    class="badge"
                                    :class="statusClass(b.status)"
                                    style="min-width: 90px; display: inline-block;"
                                >
                                    {{ b.status }}
                                </span>
                            </td>

                            <td class="text-center">
                                <button
                                    v-if="b.status === 'Booked'"
                                    class="btn btn-danger btn-sm"
                                    style="min-width: 90px;"
                                    @click="cancelBooking(b.id)"
                                    :disabled="cancelLoading === b.id"
                                >
                                    {{ cancelLoading === b.id
                                        ? 'Cancelling...'
                                        : 'Cancel' }}
                                </button>

                                <span v-else class="text-muted">
                                    —
                                </span>
                            </td>

                        </tr>
                    </tbody>

                </table>

            </div>

        </div>
    `
};
