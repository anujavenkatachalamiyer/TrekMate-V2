
export default {
    data() {
        return {
            treks: [],
            loading: true,
            error: null
        };
    },

    async mounted() {
        try {
            const response = await fetch("/api/treks", {
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Could not load treks.");
            }

            const data = await response.json();
            this.treks = data;

        } catch (error) {
            this.error = error.message;
        } finally {
            this.loading = false;
        }
    },

    template: `
        <main class="container py-5">
            <h1 class="mb-2">Explore Treks</h1>
            <p class="text-muted mb-4">
                Discover your next Himalayan adventure.
            </p>

            <div v-if="loading" class="text-center">
                Loading treks...
            </div>

            <div v-else-if="error" class="alert alert-danger">
                {{ error }}
            </div>

            <div v-else-if="treks.length === 0" class="alert alert-info">
                No approved treks are currently available.
            </div>

            <div v-else class="row g-4">
                <div
                    v-for="trek in treks"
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
                                        <strong>{{ slot.batch_name }}</strong>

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

                                    <div class="mt-2">
                                        Start: {{ slot.start_date }}
                                    </div>

                                    <div v-if="slot.end_date">
                                        End: {{ slot.end_date }}
                                    </div>

                                    <div>
                                        Available places: {{ slot.available }}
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
        </main>
    `
};
