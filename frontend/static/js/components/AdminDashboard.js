
import { apiRequest } from "../api.js";

export default {
    template: `
        <div class="container py-4">

            <h2 class="mb-4">Admin Dashboard</h2>

            <!-- Dashboard counts -->
            <div class="row g-3 mb-4">
                <div class="col-6 col-md-3">
                    <div class="card text-center p-3 h-100">
                        <h6 class="text-muted">Treks</h6>
                        <h3>{{ summary.treks }}</h3>
                    </div>
                </div>

                <div class="col-6 col-md-3">
                    <div class="card text-center p-3 h-100">
                        <h6 class="text-muted">Trekkers</h6>
                        <h3>{{ summary.trekkers }}</h3>
                    </div>
                </div>

                <div class="col-6 col-md-3">
                    <div class="card text-center p-3 h-100">
                        <h6 class="text-muted">Staff</h6>
                        <h3>{{ summary.staff }}</h3>
                    </div>
                </div>

                <div class="col-6 col-md-3">
                    <div class="card text-center p-3 h-100">
                        <h6 class="text-muted">Bookings</h6>
                        <h3>{{ summary.bookings }}</h3>
                    </div>
                </div>
            </div>

            <!-- Feedback -->
            <div v-if="error" class="alert alert-danger">
                {{ error }}
            </div>

            <div v-if="success" class="alert alert-success">
                {{ success }}
            </div>

            <div v-if="loading" class="text-center py-4">
                Loading dashboard...
            </div>

            <div v-else>

                <!-- Navigation tabs -->
                <div class="d-flex flex-wrap gap-2 mb-4">
                    <button
                        v-for="tab in tabs"
                        :key="tab"
                        class="btn btn-sm"
                        :class="activeTab === tab
                            ? 'btn-primary'
                            : 'btn-outline-primary'"
                        @click="activeTab = tab">
                        {{ tab }}
                    </button>
                </div>

                <!-- ================= TREKS ================= -->
                <div v-if="activeTab === 'Treks'">

                    <h4 class="mb-3">All Treks</h4>

                    <div class="table-responsive mb-4">
                        <table class="table table-bordered table-hover align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Trek</th>
                                    <th>Region</th>
                                    <th>Duration</th>
                                    <th>Difficulty</th>
                                    <th>Status</th>
                                    <th>Slots / Assigned Staff</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="trek in treks" :key="trek.id">
                                    <td>{{ trek.id }}</td>
                                    <td>{{ trek.name }}</td>
                                    <td>{{ trek.region }}, {{ trek.country }}</td>
                                    <td>{{ trek.duration }} days</td>
                                    <td>{{ trek.difficulty }}</td>
                                    <td>
                                        <span class="badge"
                                            :class="trekStatusClass(trek.status)">
                                            {{ trek.status }}
                                        </span>
                                    </td>
                                    <td>
    <div v-if="trek.slots.length">
        <div
            v-for="slot in trek.slots"
            :key="slot.id"
            class="mb-2"
        >
            <strong>{{ slot.start_date }}</strong>
            <br>
            <small>
                {{ slot.staff_name || "Unassigned" }}
                ({{ slot.status }})
            </small>
        </div>
    </div>
    <span v-else class="text-muted">No slots</span>
</td>
                                </tr>

                                <tr v-if="treks.length === 0">
                                    <td colspan="7" class="text-center">
                                        No treks found.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Create trek -->
                    <div class="card mb-4">
                        <div class="card-header">
                            <strong>Create New Trek</strong>
                        </div>

                        <div class="card-body">
                            <form @submit.prevent="createTrek">
                                <div class="row g-3">

                                    <div class="col-md-6">
                                        <label class="form-label">Trek Name</label>
                                        <input v-model="trekForm.trek_name"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Country</label>
                                        <input v-model="trekForm.country"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Region</label>
                                        <input v-model="trekForm.region"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Duration (days)</label>
                                        <input v-model.number="trekForm.duration"
                                            type="number" min="1"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Difficulty</label>
                                        <select v-model="trekForm.difficulty"
                                            class="form-select" required>
                                            <option value="Easy">Easy</option>
                                            <option value="Moderate">Moderate</option>
                                            <option value="Hard">Hard</option>
                                        </select>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Status</label>
                                        <select v-model="trekForm.status"
                                            class="form-select">
                                            <option value="Pending">Pending</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Archived">Archived</option>
                                        </select>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Image filename</label>
                                        <input v-model="trekForm.image"
                                            class="form-control">
                                    </div>

                                    <div class="col-12">
                                        <label class="form-label">Itinerary</label>
                                        <textarea v-model="trekForm.itinerary"
                                            class="form-control" rows="2">
                                        </textarea>
                                    </div>

                                    <div class="col-12">
                                        <button type="submit"
                                            class="btn btn-primary"
                                            :disabled="actionLoading">
                                            Create Trek
                                        </button>
                                    </div>

                                </div>
                            </form>
                        </div>
                    </div>

                    <!-- Create slot -->
                    <div class="card mb-4">
                        <div class="card-header">
                            <strong>Create Trek Slot</strong>
                        </div>

                        <div class="card-body">
                            <form @submit.prevent="createSlot">
                                <div class="row g-3">

                                    <div class="col-md-4">
                                        <label class="form-label">Trek</label>
                                        <select v-model="slotForm.trek_id"
                                            class="form-select" required>
                                            <option value="">Select trek</option>
                                            <option v-for="trek in treks"
                                                :key="trek.id"
                                                :value="trek.id">
                                                {{ trek.name }} (ID: {{ trek.id }})
                                            </option>
                                        </select>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Start Date</label>
                                        <input v-model="slotForm.start_date"
                                            type="date" class="form-control"
                                            :min="today" required>
                                    </div>

                                    <div class="col-md-2">
                                        <label class="form-label">Capacity</label>
                                        <input v-model.number="slotForm.capacity"
                                            type="number" min="1"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-3">
                                        <label class="form-label">Batch Name</label>
                                        <input v-model="slotForm.batch_name"
                                            class="form-control">
                                    </div>

                                    <div class="col-md-6">
                                        <label class="form-label">
                                            Assign Staff (optional)
                                        </label>
                                        <select v-model="slotForm.staff_id"
                                            class="form-select">
                                            <option value="">Unassigned</option>
                                            <option v-for="person in staff"
                                                :key="person.id"
                                                :value="person.id">
                                                {{ person.name }}
                                            </option>
                                        </select>
                                    </div>

                                    <div class="col-12">
                                        <button type="submit"
                                            class="btn btn-primary"
                                            :disabled="actionLoading">
                                            Create Slot
                                        </button>
                                    </div>

                                </div>
                            </form>
                        </div>
                    </div>

                    <!-- Assign staff to existing slot -->
                    <div class="card">
                        <div class="card-header">
                            <strong>Assign Staff to Existing Slot</strong>
                        </div>

                        <div class="card-body">
                            <form @submit.prevent="assignStaff">
                                <div class="row g-3">

                                    <div class="col-md-5">
                                        <label class="form-label">Trek Slot</label>
                                        <select v-model="assignmentForm.slot_id"
                                            class="form-select" required>
                                            <option value="">Select slot</option>
                                            <option v-for="slot in allSlots"
                                                :key="slot.id"
                                                :value="slot.id">
                                                {{ slot.trek_name }} -
                                                {{ slot.start_date }}
                                                (Slot {{ slot.id }})
                                            </option>
                                        </select>
                                    </div>

                                    <div class="col-md-5">
                                        <label class="form-label">Staff Member</label>
                                        <select v-model="assignmentForm.staff_id"
                                            class="form-select" required>
                                            <option value="">Select staff</option>
                                            <option v-for="person in staff"
                                                :key="person.id"
                                                :value="person.id">
                                                {{ person.name }}
                                            </option>
                                        </select>
                                    </div>

                                    <div class="col-md-2 d-flex align-items-end">
                                        <button type="submit"
                                            class="btn btn-primary w-100"
                                            :disabled="actionLoading">
                                            Assign
                                        </button>
                                    </div>

                                </div>
                            </form>
                        </div>
                    </div>

                </div>

                <!-- ================= STAFF ================= -->
                <div v-if="activeTab === 'Staff'">

                    <h4 class="mb-3">Staff Members</h4>

                    <div class="table-responsive mb-4">
                        <table class="table table-bordered table-hover">
                            <thead class="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Employee ID</th>
                                    <th>Position</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="person in staff" :key="person.id">
                                    <td>{{ person.id }}</td>
                                    <td>{{ person.name }}</td>
                                    <td>{{ person.email }}</td>
                                    <td>{{ person.phone || "—" }}</td>
                                    <td>{{ person.employee_id || "—" }}</td>
                                    <td>{{ person.position || "—" }}</td>
                                </tr>

                                <tr v-if="staff.length === 0">
                                    <td colspan="6" class="text-center">
                                        No staff members found.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Create staff -->
                    <div class="card">
                        <div class="card-header">
                            <strong>Create Staff Member</strong>
                        </div>

                        <div class="card-body">
                            <form @submit.prevent="createStaff">
                                <div class="row g-3">

                                    <div class="col-md-6">
                                        <label class="form-label">First Name</label>
                                        <input v-model="staffForm.first_name"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-6">
                                        <label class="form-label">Last Name</label>
                                        <input v-model="staffForm.last_name"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-6">
                                        <label class="form-label">Email</label>
                                        <input v-model="staffForm.email"
                                            type="email" class="form-control"
                                            required>
                                    </div>

                                    <div class="col-md-6">
                                        <label class="form-label">Username</label>
                                        <input v-model="staffForm.username"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-6">
                                        <label class="form-label">Password</label>
                                        <input v-model="staffForm.password"
                                            type="password" minlength="5"
                                            class="form-control" required>
                                    </div>

                                    <div class="col-md-6">
                                        <label class="form-label">Phone</label>
                                        <input v-model="staffForm.phone"
                                            class="form-control">
                                    </div>

                                    <div class="col-md-4">
                                        <label class="form-label">Employee ID</label>
                                        <input v-model="staffForm.employee_id"
                                            class="form-control">
                                    </div>

                                    <div class="col-md-4">
                                        <label class="form-label">Position</label>
                                        <input v-model="staffForm.position"
                                            class="form-control">
                                    </div>

                                    <div class="col-md-4">
                                        <label class="form-label">Experience</label>
                                        <input v-model.number="staffForm.experience"
                                            type="number" min="0"
                                            class="form-control">
                                    </div>

                                    <div class="col-12">
                                        <label class="form-label">Description</label>
                                        <textarea v-model="staffForm.description"
                                            class="form-control" rows="2">
                                        </textarea>
                                    </div>

                                    <div class="col-12">
                                        <button type="submit"
                                            class="btn btn-primary"
                                            :disabled="actionLoading">
                                            Create Staff
                                        </button>
                                    </div>

                                </div>
                            </form>
                        </div>
                    </div>

                </div>

                <!-- ================= USERS ================= -->
                <div v-if="activeTab === 'Users'">

                    <h4 class="mb-3">Trekkers</h4>

                    <input v-model="userSearch"
                        class="form-control mb-3"
                        placeholder="Search by name, email or phone">

                    <div class="table-responsive">
                        <table class="table table-bordered table-hover align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Active</th>
                                    <th>Blacklisted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="person in filteredUsers"
                                    :key="person.id">
                                    <td>{{ person.id }}</td>
                                    <td>{{ person.name }}</td>
                                    <td>{{ person.email }}</td>
                                    <td>{{ person.phone || "—" }}</td>
                                    <td>
                                        <span class="badge"
                                            :class="person.active
                                                ? 'bg-success' : 'bg-secondary'">
                                            {{ person.active ? "Yes" : "No" }}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="badge"
                                            :class="person.blacklisted
                                                ? 'bg-danger' : 'bg-success'">
                                            {{ person.blacklisted ? "Yes" : "No" }}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="d-flex gap-2 flex-wrap">
                                            <button
                                                class="btn btn-sm btn-outline-primary"
                                                :disabled="person.blacklisted || actionLoading"
                                                @click="toggleActive(person)">
                                                {{ person.active
                                                    ? "Deactivate" : "Activate" }}
                                            </button>

                                            <button
                                                class="btn btn-sm btn-danger"
                                                :disabled="person.blacklisted || actionLoading"
                                                @click="blacklistUser(person)">
                                                Blacklist
                                            </button>
                                        </div>
                                    </td>
                                </tr>

                                <tr v-if="filteredUsers.length === 0">
                                    <td colspan="7" class="text-center">
                                        No trekkers found.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                </div>

                <!-- ================= BOOKINGS ================= -->
                <div v-if="activeTab === 'Bookings'">

                    <h4 class="mb-3">All Bookings</h4>

                    <input v-model="bookingSearch"
                        class="form-control mb-3"
                        placeholder="Search by trek, trekker or booking status">

                    <div class="table-responsive">
                        <table class="table table-bordered table-hover align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Trekker</th>
                                    <th>Trek</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Participants</th>
                                    <th>Status</th>
                                    <th>Payment</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="booking in filteredBookings"
                                    :key="booking.id">
                                    <td>{{ booking.id }}</td>
                                    <td>{{ booking.user_name }}</td>
                                    <td>{{ booking.trek_name }}</td>
                                    <td>{{ booking.start_date }}</td>
                                    <td>{{ booking.end_date }}</td>
                                    <td>{{ booking.participants }}</td>
                                    <td>
                                        <span class="badge"
                                            :class="bookingStatusClass(booking.status)">
                                            {{ booking.status }}
                                        </span>
                                    </td>
                                    <td>{{ booking.payment_status }}</td>
                                </tr>

                                <tr v-if="filteredBookings.length === 0">
                                    <td colspan="8" class="text-center">
                                        No bookings found.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                </div>

            </div>
        </div>
    `,

    data() {
        return {
            loading: true,
            actionLoading: false,
            error: null,
            success: null,

            activeTab: "Treks",
            tabs: ["Treks", "Staff", "Users", "Bookings"],

            summary: {
                treks: 0,
                trekkers: 0,
                staff: 0,
                bookings: 0
            },

            treks: [],
            staff: [],
            users: [],
            bookings: [],

            userSearch: "",
            bookingSearch: "",

            trekForm: {
                trek_name: "",
                country: "",
                region: "",
                duration: 1,
                difficulty: "Moderate",
                itinerary: "",
                image: "",
                status: "Pending"
            },

            slotForm: {
                trek_id: "",
                start_date: "",
                capacity: 1,
                batch_name: "",
                staff_id: ""
            },

            assignmentForm: {
                slot_id: "",
                staff_id: ""
            },

            staffForm: {
                first_name: "",
                last_name: "",
                email: "",
                username: "",
                password: "",
                phone: "",
                employee_id: "",
                position: "",
                description: "",
                experience: 0
            }
        };
    },

    computed: {
        today() {
            return new Date().toISOString().split("T")[0];
        },

        filteredUsers() {
            const query = this.userSearch.toLowerCase().trim();

            if (!query) return this.users;

            return this.users.filter(person =>
                [
                    person.name,
                    person.email,
                    person.phone
                ].some(value =>
                    String(value || "").toLowerCase().includes(query)
                )
            );
        },

        filteredBookings() {
            const query = this.bookingSearch.toLowerCase().trim();

            if (!query) return this.bookings;

            return this.bookings.filter(booking =>
                [
                    booking.user_name,
                    booking.trek_name,
                    booking.status,
                    booking.payment_status
                ].some(value =>
                    String(value || "").toLowerCase().includes(query)
                )
            );
        },

        allSlots() {
            return this.treks.flatMap(trek =>
                (trek.slots || []).map(slot => ({
                    ...slot,
                    trek_name: trek.name
                }))
            );
        }
    },

    mounted() {
        this.loadDashboard();
    },

    methods: {
        async loadDashboard() {
            this.loading = true;
            this.error = null;

            try {
                const [
                    summary,
                    treks,
                    staff,
                    users,
                    bookings
                ] = await Promise.all([
                    apiRequest("/api/admin/summary"),
                    apiRequest("/api/admin/treks"),
                    apiRequest("/api/admin/staff"),
                    apiRequest("/api/admin/users"),
                    apiRequest("/api/admin/bookings")
                ]);

                this.summary = summary;
                this.treks = treks;
                this.staff = staff;
                this.users = users;
                this.bookings = bookings;

            } catch (err) {
                this.error = err.message;
            } finally {
                this.loading = false;
            }
        },

        async refreshDashboard(message) {
            this.success = message;
            this.error = null;
            await this.loadDashboard();
        },

        trekStatusClass(status) {
            return {
                Approved: "bg-success",
                Pending: "bg-warning text-dark",
                Archived: "bg-secondary"
            }[status] || "bg-secondary";
        },

        bookingStatusClass(status) {
            return {
                Booked: "bg-success",
                Cancelled: "bg-danger",
                Completed: "bg-secondary"
            }[status] || "bg-secondary";
        },

        async createTrek() {
            this.actionLoading = true;
            this.error = null;
            this.success = null;

            try {
                await apiRequest("/api/admin/treks", {
                    method: "POST",
                    body: this.trekForm
                });

                this.trekForm = {
                    trek_name: "",
                    country: "",
                    region: "",
                    duration: 1,
                    difficulty: "Moderate",
                    itinerary: "",
                    image: "",
                    status: "Pending"
                };

                await this.refreshDashboard("Trek created successfully.");

            } catch (err) {
                this.error = err.message;
            } finally {
                this.actionLoading = false;
            }
        },

        async createSlot() {
            this.actionLoading = true;
            this.error = null;
            this.success = null;

            try {
                const payload = {
                    start_date: this.slotForm.start_date,
                    capacity: this.slotForm.capacity,
                    batch_name: this.slotForm.batch_name || null,
                    staff_id: this.slotForm.staff_id || null
                };

                await apiRequest(
                    `/api/admin/treks/${this.slotForm.trek_id}/slots`,
                    {
                        method: "POST",
                        body: payload
                    }
                );

                this.slotForm = {
                    trek_id: "",
                    start_date: "",
                    capacity: 1,
                    batch_name: "",
                    staff_id: ""
                };

                await this.refreshDashboard("Slot created successfully.");

            } catch (err) {
                this.error = err.message;
            } finally {
                this.actionLoading = false;
            }
        },

        async assignStaff() {
            this.actionLoading = true;
            this.error = null;
            this.success = null;

            try {
                await apiRequest(
                    `/api/admin/slots/${this.assignmentForm.slot_id}/staff`,
                    {
                        method: "PUT",
                        body: {
                            staff_id: this.assignmentForm.staff_id
                        }
                    }
                );

                this.assignmentForm = {
                    slot_id: "",
                    staff_id: ""
                };

                await this.refreshDashboard("Staff assigned successfully.");

            } catch (err) {
                this.error = err.message;
            } finally {
                this.actionLoading = false;
            }
        },

        async createStaff() {
            this.actionLoading = true;
            this.error = null;
            this.success = null;

            try {
                await apiRequest("/api/admin/staff", {
                    method: "POST",
                    body: this.staffForm
                });

                this.staffForm = {
                    first_name: "",
                    last_name: "",
                    email: "",
                    username: "",
                    password: "",
                    phone: "",
                    employee_id: "",
                    position: "",
                    description: "",
                    experience: 0
                };

                await this.refreshDashboard("Staff member created successfully.");

            } catch (err) {
                this.error = err.message;
            } finally {
                this.actionLoading = false;
            }
        },

        async toggleActive(person) {
            this.actionLoading = true;
            this.error = null;
            this.success = null;

            try {
                await apiRequest(
                    `/api/admin/users/${person.id}/toggle-active`,
                    { method: "POST" }
                );

                await this.refreshDashboard("User status updated.");

            } catch (err) {
                this.error = err.message;
            } finally {
                this.actionLoading = false;
            }
        },

        async blacklistUser(person) {
            if (!confirm(`Blacklist ${person.name}? They will no longer be able to log in.`)) {
                return;
            }

            this.actionLoading = true;
            this.error = null;
            this.success = null;

            try {
                await apiRequest(
                    `/api/admin/users/${person.id}/blacklist`,
                    { method: "POST" }
                );

                await this.refreshDashboard("User blacklisted successfully.");

            } catch (err) {
                this.error = err.message;
            } finally {
                this.actionLoading = false;
            }
        }
    }
};
