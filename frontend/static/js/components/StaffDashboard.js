
import { apiRequest } from "../api.js";

export default {
    name: "StaffDashboard",

    data() {
        return {
            slots: [],
            loading: false,
            error: null,
            success: null,
            expandedSlot: null,
            participants: [],
            participantsLoading: false,
            statusOptions: ["Open", "Closed", "Ongoing", "Completed"]
        };
    },

    async mounted() {
        await this.loadSlots();
    },

    methods: {
        async loadSlots() {
            this.loading = true;
            this.error = null;

            try {
                const data = await apiRequest("/api/staff/slots");

                this.slots = data.map(slot => ({
                    ...slot,
                    editedCapacity: slot.capacity,
                    editedStatus: slot.status
                }));
            } catch (err) {
                this.error = err.message;
            } finally {
                this.loading = false;
            }
        },

        async saveSlot(slot) {
            this.error = null;
            this.success = null;

            try {
                const data = await apiRequest(
                    `/api/staff/slots/${slot.id}`,
                    {
                        method: "PUT",
                        body: {
                            capacity: Number(slot.editedCapacity),
                            status: slot.editedStatus
                        }
                    }
                );

                Object.assign(slot, {
                    ...data.slot,
                    editedCapacity: data.slot.capacity,
                    editedStatus: data.slot.status
                });

                this.success = "Slot updated successfully.";
            } catch (err) {
                this.error = err.message;
            }
        },

        async toggleParticipants(slot) {
            this.error = null;
            this.success = null;

            if (this.expandedSlot === slot.id) {
                this.expandedSlot = null;
                this.participants = [];
                return;
            }

            this.expandedSlot = slot.id;
            this.participants = [];
            this.participantsLoading = true;

            try {
                this.participants = await apiRequest(
                    `/api/staff/slots/${slot.id}/participants`
                );
            } catch (err) {
                this.error = err.message;
            } finally {
                this.participantsLoading = false;
            }
        }
    },

    template: `
        <div class="container py-4">
            <h2 class="mb-4">Staff Dashboard</h2>

            <div v-if="error" class="alert alert-danger">
                {{ error }}
            </div>

            <div v-if="success" class="alert alert-success">
                {{ success }}
            </div>

            <div v-if="loading" class="text-center py-4">
                Loading your slots...
            </div>

            <div v-else>
                <div v-if="slots.length === 0" class="alert alert-info">
                    No slots have been assigned to you yet.
                </div>

                <div v-else class="table-responsive">
                    <table class="table table-bordered table-hover align-middle">
                        <thead class="table-light">
                            <tr>
                                <th>Trek</th>
                                <th>Start</th>
                                <th>End</th>
                                <th>Capacity</th>
                                <th>Booked</th>
                                <th>Available</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            <template v-for="slot in slots" :key="slot.id">
                                <tr>
                                    <td>{{ slot.trek_name }}</td>
                                    <td>{{ slot.start_date }}</td>
                                    <td>{{ slot.end_date }}</td>

                                    <td style="min-width: 90px;">
                                        <input
                                            type="number"
                                            class="form-control form-control-sm"
                                            min="1"
                                            v-model.number="slot.editedCapacity"
                                        >
                                    </td>

                                    <td>{{ slot.booked_participants }}</td>
                                    <td>{{ slot.available }}</td>

                                    <td style="min-width: 130px;">
                                        <select
                                            class="form-select form-select-sm"
                                            v-model="slot.editedStatus"
                                        >
                                            <option
                                                v-for="status in statusOptions"
                                                :key="status"
                                                :value="status"
                                            >
                                                {{ status }}
                                            </option>
                                        </select>
                                    </td>

                                    <td style="min-width: 180px;">
                                        <button
                                            class="btn btn-sm btn-primary me-1 mb-1"
                                            @click="saveSlot(slot)"
                                        >
                                            Save
                                        </button>

                                        <button
                                            class="btn btn-sm btn-outline-secondary mb-1"
                                            @click="toggleParticipants(slot)"
                                        >
                                            {{ expandedSlot === slot.id
                                                ? "Hide"
                                                : "Participants" }}
                                        </button>
                                    </td>
                                </tr>

                                <tr v-if="expandedSlot === slot.id">
                                    <td colspan="8">
                                        <h6 class="mb-3">
                                            Participants — {{ slot.trek_name }}
                                        </h6>

                                        <div v-if="participantsLoading">
                                            Loading participants...
                                        </div>

                                        <div
                                            v-else-if="participants.length === 0"
                                            class="text-muted"
                                        >
                                            No booked or completed participants.
                                        </div>

                                        <div v-else class="table-responsive">
                                            <table class="table table-sm table-striped">
                                                <thead>
                                                    <tr>
                                                        <th>Name</th>
                                                        <th>Phone</th>
                                                        <th>Participants</th>
                                                        <th>Emergency Contact</th>
                                                        <th>Emergency Phone</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    <tr
                                                        v-for="(person, index) in participants"
                                                        :key="index"
                                                    >
                                                        <td>{{ person.name }}</td>
                                                        <td>{{ person.phone || "—" }}</td>
                                                        <td>{{ person.participants }}</td>
                                                        <td>{{ person.emergency_contact || "—" }}</td>
                                                        <td>{{ person.emergency_phone || "—" }}</td>
                                                        <td>{{ person.status }}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </td>
                                </tr>
                            </template>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `
};
