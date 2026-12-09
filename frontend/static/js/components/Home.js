
import { apiRequest } from "../api.js";

export default {
    data() {
        return {
            treks: [],
            loading: true,
            error: null,

            // User role
            role: localStorage.getItem("role"),

            // Difficulty filter
            difficulty: "All",

            // Booking form
            selectedSlot: null,
            participants: 1,
            emergencyContact: "",
            emergencyPhone: "",
            bookingLoading: false,
            bookingError: null,
            bookingSuccess: null
        };
    },

    computed: {
        filteredTreks() {
            if (this.difficulty === "All") {
                return this.treks;
            }

            return this.treks.filter(
                trek => trek.difficulty === this.difficulty
            );
        }
    },

    async mounted() {
        await this.loadTreks();
    },

    methods: {
        // Fetch treks and update availability
        async loadTreks() {
            try {
                this.error = null;
                this.treks = await apiRequest("/api/treks");
            } catch (error) {
                this.error = error.message;
            } finally {
                this.loading = false;
            }
        },

        // Open booking form
        openBookingForm(slot) {
            this.selectedSlot = slot;
            this.participants = 1;
            this.emergencyContact = "";
            this.emergencyPhone = "";
            this.bookingError = null;
            this.bookingSuccess = null;
        },

        // Close booking form
        closeBookingForm() {
            this.selectedSlot = null;
            this.bookingError = null;
        },

        // Submit booking
        async confirmBooking() {
            this.bookingLoading = true;
            this.bookingError = null;
            this.bookingSuccess = null;

            try {
                const response = await apiRequest("/api/bookings", {
                    method: "POST",
                    body: {
                        slot_id: this.selectedSlot.id,
                        participants: this.participants,
                        emergency_contact: this.emergencyContact,
                        emergency_phone: this.emergencyPhone
                    }
                });

                this.bookingSuccess = response.message;
                this.selectedSlot = null;

                // Refresh slots to update availability
                await this.loadTreks();

            } catch (error) {
                this.bookingError = error.message;
            } finally {
                this.bookingLoading = false;
            }
        }
    },

    template: `
        <main class="container py-5">
            <h1 class="mb-2">Explore Treks</h1>

            <p class="text-muted mb-4">
                Discover your next Himalayan adventure.
            </p>

            <!-- Success message -->
            <div v-if="bookingSuccess" class="alert alert-success">
                {{ bookingSuccess }}
            </div>

            <!-- Loading -->
            <div v-if="loading" class="text-center">
                Loading treks...
            </div>

            <!-- Error -->
            <div v-else-if="error" class="alert alert-danger">
                {{ error }}
            </div>

            <div v-else-if="treks.length === 0"
                 class="alert alert-info">
                No approved treks are currently available.
            </div>

            <div v-else>

                <!-- Difficulty filter -->
                <div class="mb-4" style="max-width: 250px;">
                    <label class="form-label">
                        Filter by difficulty
                    </label>

                    <select class="form-select"
                            v-model="difficulty">
                        <option value="All">All</option>
                        <option value="Easy">Easy</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>

                <!-- No matching treks -->
                <div v-if="filteredTreks.length === 0"
                     class="alert alert-info">
                    No treks match this difficulty.
                </div>

                <!-- Trek cards -->
                <div v-else class="row g-4">

                    <div
                        v-for="trek in filteredTreks"
                        :key="trek.id"
                        class="col-md-6"
                    >
                        <div class="card h-100 shadow-sm">

                            <img
                                v-if="trek.image"
                                :src="'/static/images/' + trek.image"
                                class="card-img-top"
                                alt="Trek image"
                                style="height: 220px; object-fit: cover;"
                            >

                            <div class="card-body">

                                <h5 class="card-title">
                                    {{ trek.name }}
                                </h5>

                                <p class="text-muted">
                                    {{ trek.region }}, {{ trek.country }}
                                </p>

                                <p>
                                    <strong>Duration:</strong>
                                    {{ trek.duration }} days
                                </p>

                                <p>
                                    <strong>Difficulty:</strong>
                                    {{ trek.difficulty }}
                                </p>

                                <h6 class="mt-3">Slots</h6>

                                <div v-if="trek.slots && trek.slots.length">

                                    <div
                                        v-for="slot in trek.slots"
                                        :key="slot.id"
                                        class="border rounded p-3 mb-2"
                                    >

                                        <div class="d-flex justify-content-between align-items-center">

                                            <strong>
                                                {{ slot.start_date }} - {{ slot.end_date }}
                                            </strong>

                                            <span
                                                class="badge"
                                                :class="{
                                                    'bg-success': slot.status === 'Open',
                                                    'bg-danger': slot.status === 'Closed',
                                                    'bg-warning text-dark': slot.status === 'Ongoing',
                                                    'bg-secondary': slot.status === 'Completed'
                                                }"
                                            >
                                                {{ slot.status }}
                                            </span>

                                        </div>

                                        <div>
                                            Available places: {{ slot.available }}
                                        </div>

                                        <!-- Book button -->
                                        <button
                                            v-if="role === 'user' && slot.status === 'Open' && slot.available > 0"
                                            class="btn btn-primary btn-sm mt-2"
                                            @click="openBookingForm(slot)"
                                        >
                                            Book
                                        </button>

                                        <!-- Booking form -->
                                        <div
                                            v-if="selectedSlot && selectedSlot.id === slot.id"
                                            class="card mt-3 bg-light"
                                        >

                                            <div class="card-body">

                                                <h6>Book this trek</h6>

                                                <div class="mb-3">
                                                    <label class="form-label">
                                                        Number of participants
                                                    </label>

                                                    <input
                                                        type="number"
                                                        class="form-control"
                                                        v-model.number="participants"
                                                        min="1"
                                                        :max="slot.available"
                                                    >
                                                </div>

                                                <div class="mb-3">
                                                    <label class="form-label">
                                                        Emergency contact name
                                                    </label>

                                                    <input
                                                        type="text"
                                                        class="form-control"
                                                        v-model="emergencyContact"
                                                        required
                                                    >
                                                </div>

                                                <div class="mb-3">
                                                    <label class="form-label">
                                                        Emergency contact phone
                                                    </label>

                                                    <input
                                                        type="tel"
                                                        class="form-control"
                                                        v-model="emergencyPhone"
                                                        required
                                                    >
                                                </div>

                                                <!-- Booking error -->
                                                <div
                                                    v-if="bookingError"
                                                    class="alert alert-danger"
                                                >
                                                    {{ bookingError }}
                                                </div>

                                                <div class="d-flex gap-2">

                                                    <button
                                                        class="btn btn-success btn-sm"
                                                        @click="confirmBooking"
                                                        :disabled="bookingLoading || !emergencyContact.trim() || !emergencyPhone.trim() || participants < 1 || participants > slot.available"
                                                    >
                                                        {{ bookingLoading ? 'Booking...' : 'Confirm' }}
                                                    </button>

                                                    <button
                                                        class="btn btn-secondary btn-sm"
                                                        @click="closeBookingForm"
                                                        :disabled="bookingLoading"
                                                    >
                                                        Cancel
                                                    </button>

                                                </div>

                                            </div>
                                        </div>

                                    </div>
                                </div>

                                <p v-else class="text-muted">
                                    No upcoming slots available.
                                </p>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    `
};
