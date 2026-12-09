
from flask import request
from flask_restful import Resource
from flask_security import auth_required, roles_required, current_user

from models import db, Slot, Booking


def staff_slot_to_dict(slot):
    return {
        "id": slot.id,
        "trek_name": slot.trek.trek_name,
        "start_date": slot.start_date.isoformat(),
        "end_date": slot.end_date.isoformat(),
        "capacity": slot.capacity,
        "available": slot.available,
        "booked_participants": slot.capacity - slot.available,
        "status": slot.status,
    }


class StaffSlotListResource(Resource):
    @auth_required("token")
    @roles_required("staff")
    def get(self):
        slots = (
            Slot.query
            .filter_by(staff_id=current_user.id)
            .join(Slot.trek)
            .order_by(Slot.start_date)
            .all()
        )

        return [staff_slot_to_dict(slot) for slot in slots], 200


class StaffSlotResource(Resource):
    @auth_required("token")
    @roles_required("staff")
    def put(self, slot_id):
        data = request.get_json() or {}

        # 1. Slot must exist.
        slot = Slot.query.get(slot_id)
        if slot is None:
            return {"message": "Slot not found"}, 404

        # 2. Only assigned staff can manage this slot.
        if slot.staff_id != current_user.id:
            return {"message": "You are not assigned to this slot"}, 403

        # 3. Validate status, if provided.
        allowed_statuses = ["Open", "Closed", "Ongoing", "Completed"]
        if "status" in data and data["status"] not in allowed_statuses:
            return {"message": "Invalid slot status"}, 400

        # 4. Capacity cannot be below participants already booked.
        if "capacity" in data:
            try:
                new_capacity = int(data["capacity"])
            except (TypeError, ValueError):
                return {"message": "Capacity must be a valid integer"}, 400

            booked = slot.capacity - slot.available

            if new_capacity < booked:
                return {
                    "message": f"{booked} participants already booked"
                }, 400

            if new_capacity <= 0:
                return {"message": "Capacity must be greater than zero"}, 400

            slot.capacity = new_capacity

        if "status" in data:
            slot.status = data["status"]

        # 5. Completing a slot completes its booked bookings.
        if slot.status == "Completed":
            for booking in slot.bookings:
                if booking.status == "Booked":
                    booking.status = "Completed"

        db.session.commit()

        return {
            "message": "Slot updated successfully",
            "slot": staff_slot_to_dict(slot),
        }, 200


class StaffSlotParticipantsResource(Resource):
    @auth_required("token")
    @roles_required("staff")
    def get(self, slot_id):
        slot = Slot.query.get(slot_id)

        if slot is None:
            return {"message": "Slot not found"}, 404

        if slot.staff_id != current_user.id:
            return {"message": "You are not assigned to this slot"}, 403

        bookings = (
            Booking.query
            .filter(
                Booking.slot_id == slot.id,
                Booking.status.in_(["Booked", "Completed"]),
            )
            .all()
        )

        participants = []

        for booking in bookings:
            user = booking.user
            participants.append({
                "name": f"{user.first_name} {user.last_name}".strip(),
                "phone": user.phone,
                "participants": booking.participants,
                "emergency_contact": booking.emergency_contact,
                "emergency_phone": booking.emergency_phone,
                "status": booking.status,
            })

        return participants, 200
