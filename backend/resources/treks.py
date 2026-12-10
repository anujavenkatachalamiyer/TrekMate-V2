
from datetime import date

from flask_restful import Resource

from models import Trek, Slot



def trek_to_dict(trek):
    """Convert a trek and its future slots into JSON-ready data."""

    future_slots = (
        Slot.query
        .filter(
            Slot.trek_id == trek.id,
            Slot.start_date >= date.today(),
        )
        .order_by(Slot.start_date)
        .all()
    )

    slots = []

    for slot in future_slots:
        actual_available = slot.available

        # A fully booked Open slot is displayed as Closed.
        # Manually Closed, Ongoing and Completed slots remain unchanged.
        display_status = slot.status
        display_available = 0

        if slot.status == "Open" and actual_available > 0:
            display_status = "Open"
            display_available = actual_available
        elif slot.status == "Open":
            display_status = "Closed"

        slots.append({
            "id": slot.id,
            "batch_name": slot.batch_name,
            "start_date": slot.start_date.isoformat(),
            "end_date": (
                slot.end_date.isoformat()
                if slot.end_date else None
            ),
            "capacity": slot.capacity,
            "available": display_available,
            "status": display_status,
            "staff_id": slot.staff_id,
        })

    return {
        "id": trek.id,
        "name": trek.trek_name,
        "country": trek.country,
        "region": trek.region,
        "duration": trek.duration,
        "difficulty": trek.difficulty,
        "itinerary": trek.itinerary,
        "image": trek.image,
        "status": trek.status,
        "slots": slots,
    }


class TrekListResource(Resource):
    def get(self):
        """Return all approved treks and their future slots."""

        treks = (
            Trek.query
            .filter_by(status="Approved")
            .order_by(Trek.trek_name)
            .all()
        )

        return [trek_to_dict(trek) for trek in treks], 200


class TrekDetailResource(Resource):
    def get(self, trek_id):
        """Return one approved trek, or 404 if unavailable."""

        trek = Trek.query.filter_by(
            id=trek_id,
            status="Approved",
        ).first()

        if trek is None:
            return {"message": "Trek not found"}, 404

        return trek_to_dict(trek), 200
