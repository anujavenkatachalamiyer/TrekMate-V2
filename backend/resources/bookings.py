
from datetime import date

from flask import request
from flask_restful import Resource
from flask_security import auth_required, roles_required, current_user

from models import db, Booking, Slot


class BookingListResource(Resource):

    @auth_required("token")
    @roles_required("user")
    def post(self):
        data = request.get_json(silent=True) or {}

        slot_id = data.get("slot_id")
        participants = data.get("participants")

        # 1. Check whether the slot exists.
        slot = Slot.query.get(slot_id)

        if not slot:
            return {"message": "Slot not found."}, 404

        # 2. Check trek approval and slot status.
        if slot.trek.status != "Approved" or slot.status != "Open":
            return {
                "message": "This trek or slot is not available for booking."
            }, 400

        # 3. Check that the slot starts after today.
        if slot.start_date <= date.today():
            return {
                "message": "Bookings are only allowed for future slots."
            }, 400

        # 4. Check for an existing active booking by this user.
        existing_booking = Booking.query.filter_by(
            user_id=current_user.id,
            slot_id=slot.id,
            status="Booked"
        ).first()

        if existing_booking:
            return {
                "message": "You already have a booking for this slot."
            }, 409

        # 5. Validate participants against remaining capacity.
        if (
            not isinstance(participants, int)
            or isinstance(participants, bool)
            or participants < 1
            or participants > slot.available
        ):
            return {
                "message": f"Only {slot.available} places left."
            }, 400

        # 6. Create and save the booking.
        booking = Booking(
            user_id=current_user.id,
            slot_id=slot.id,
            participants=participants,
            emergency_contact=data.get("emergency_contact"),
            emergency_phone=data.get("emergency_phone"),
            food_preference=data.get("food_preference"),
            status="Booked"
        )

        db.session.add(booking)
        db.session.commit()

        return {
            "message": "Booking created successfully.",
            "booking_id": booking.id
        }, 201

    @auth_required("token")
    @roles_required("user")
    def get(self):
        bookings = (
            Booking.query
            .filter_by(user_id=current_user.id)
            .order_by(Booking.booking_date.desc())
            .all()
        )

        result = []

        for booking in bookings:
            result.append({
                "id": booking.id,
                "trek_name": booking.slot.trek.trek_name,
                "start_date": booking.slot.start_date.isoformat(),
                "end_date": booking.slot.end_date.isoformat(),
                "participants": booking.participants,
                "status": booking.status
            })

        return result, 200


class BookingCancelResource(Resource):

    @auth_required("token")
    @roles_required("user")
    def post(self, booking_id):

        # Only find a booking belonging to the logged-in user.
        booking = Booking.query.filter_by(
            id=booking_id,
            user_id=current_user.id
        ).first()

        # 1. Return 404 for missing or someone else's booking.
        if not booking:
            return {"message": "Booking not found."}, 404

        # 2. Only Booked bookings can be cancelled before the start date.
        if booking.status != "Booked":
            return {
                "message": "Only active bookings can be cancelled."
            }, 400

        if booking.slot.start_date <= date.today():
            return {
                "message": "Bookings cannot be cancelled on or after the start date."
            }, 400

        booking.status = "Cancelled"
        db.session.commit()

        return {
            "message": "Booking cancelled successfully."
        }, 200
