
from datetime import date

from flask import request, current_app
from flask_restful import Resource
from flask_security import auth_required, roles_required, hash_password

from models import db, Trek, Slot, User, Role, Booking, StaffProfile


def has_role(user, role_name):
    """Check whether a user has a particular role."""
    return any(role.name == role_name for role in user.roles)



def admin_trek_to_dict(trek):
    """Return a trek with all its slots, including past slots."""
    slots = (
        Slot.query
        .filter_by(trek_id=trek.id)
        .order_by(Slot.start_date)
        .all()
    )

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
        "slots": [
            {
                "id": slot.id,
                "batch_name": slot.batch_name,
                "start_date": slot.start_date.isoformat(),
                "end_date": (
                    slot.end_date.isoformat()
                    if slot.end_date else None
                ),
                "capacity": slot.capacity,
                "available": slot.available,
                "status": slot.status,
                "staff_id": slot.staff_id,
                "staff_name": (
                    f"{slot.staff.first_name} {slot.staff.last_name}".strip()
                    if slot.staff else None
                ),
            }
            for slot in slots
        ],
    }



class AdminSummaryResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def get(self):
        trek_count = Trek.query.count()

        trekker_count = (
            User.query
            .join(User.roles)
            .filter(Role.name == "user")
            .distinct()
            .count()
        )

        staff_count = (
            User.query
            .join(User.roles)
            .filter(Role.name == "staff")
            .distinct()
            .count()
        )

        booking_count = Booking.query.count()

        return {
            "treks": trek_count,
            "trekkers": trekker_count,
            "staff": staff_count,
            "bookings": booking_count,
        }, 200


class AdminTrekListResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def get(self):
        treks = Trek.query.order_by(Trek.trek_name).all()

        return [
            admin_trek_to_dict(trek)
            for trek in treks
        ], 200

    @auth_required("token")
    @roles_required("admin")
    def post(self):
        data = request.get_json(silent=True) or {}

        required_fields = [
            "trek_name",
            "country",
            "region",
            "duration",
            "difficulty",
        ]

        missing = [
            field for field in required_fields
            if data.get(field) is None or str(data.get(field)).strip() == ""
        ]

        if missing:
            return {
                "message": "Missing required fields: " + ", ".join(missing)
            }, 400

        try:
            duration = int(data["duration"])
        except (ValueError, TypeError):
            return {"message": "Duration must be a positive integer"}, 400

        if duration <= 0:
            return {"message": "Duration must be a positive integer"}, 400

        if data["difficulty"] not in ("Easy", "Moderate", "Hard"):
            return {"message": "Difficulty must be Easy, Moderate, or Hard"}, 400

        status = data.get("status", "Pending")
        if status not in ("Pending", "Approved", "Archived"):
            return {"message": "Invalid trek status"}, 400

        trek = Trek(
            trek_name=data["trek_name"].strip(),
            country=data["country"].strip(),
            region=data["region"].strip(),
            duration=duration,
            difficulty=data["difficulty"],
            itinerary=data.get("itinerary"),
            image=data.get("image"),
            status=status,
        )

        db.session.add(trek)
        db.session.commit()

        return admin_trek_to_dict(trek), 201


class AdminSlotCreateResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def post(self, trek_id):
        trek = Trek.query.get(trek_id)

        if trek is None:
            return {"message": "Trek not found"}, 404

        data = request.get_json(silent=True) or {}

        if not data.get("start_date") or data.get("capacity") is None:
            return {
                "message": "start_date and capacity are required"
            }, 400

        try:
            start_date = date.fromisoformat(data["start_date"])
            capacity = int(data["capacity"])
        except (ValueError, TypeError):
            return {
                "message": "Provide a valid date (YYYY-MM-DD) and capacity"
            }, 400

        if capacity <= 0:
            return {"message": "Capacity must be greater than zero"}, 400
        if start_date < date.today():
            return {"message":"Slot start date cannot be in the past"}, 400
        
        staff_id = data.get("staff_id") or None

        if staff_id is not None:
            staff = User.query.get(staff_id)

            if staff is None:
                return {"message": "Staff user not found"}, 404

            if not has_role(staff, "staff"):
                return {"message": "Assigned user must have the staff role"}, 400

        slot = Slot(
            trek_id=trek.id,
            start_date=start_date,
            capacity=capacity,
            batch_name=data.get("batch_name"),
            staff_id=staff_id,
        )

        db.session.add(slot)
        db.session.commit()

        return {
            "message": "Slot created successfully",
            "slot": {
                "id": slot.id,
                "trek_id": slot.trek_id,
                "start_date": slot.start_date.isoformat(),
                "end_date": slot.end_date.isoformat(),
                "capacity": slot.capacity,
                "available": slot.available,
                "status": slot.status,
                "staff_id": slot.staff_id,
            },
        }, 201


class AdminSlotStaffResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def put(self, slot_id):
        slot = Slot.query.get(slot_id)

        if slot is None:
            return {"message": "Slot not found"}, 404

        data = request.get_json(silent=True) or {}
        staff_id = data.get("staff_id")

        if staff_id is None:
            return {"message": "staff_id is required"}, 400

        staff = User.query.get(staff_id)

        if staff is None:
            return {"message": "User not found"}, 404

        if not has_role(staff, "staff"):
            return {"message": "Assigned user must have the staff role"}, 400

        slot.staff_id = staff.id
        db.session.commit()

        return {
            "message": "Staff assigned successfully",
            "slot_id": slot.id,
            "staff_id": slot.staff_id,
        }, 200


class AdminStaffResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def get(self):
        """List all staff members and their profiles."""

        staff_users = (
            User.query
            .join(User.roles)
            .filter(Role.name == "staff")
            .order_by(User.first_name)
            .all()
        )

        return [
            {
                "id": user.id,
                "name": f"{user.first_name} {user.last_name}".strip(),
                "email": user.email,
                "phone": user.phone,
                "employee_id": (
                    user.staff_profile.employee_id
                    if user.staff_profile else None
                ),
                "position": (
                    user.staff_profile.position
                    if user.staff_profile else None
                ),
                "description": (
                    user.staff_profile.description
                    if user.staff_profile else None
                ),
                "experience": (
                    user.staff_profile.experience
                    if user.staff_profile else None
                ),
            }
            for user in staff_users
        ], 200

    @auth_required("token")
    @roles_required("admin")
    def post(self):
        """Create a staff user and their staff profile."""

        data = request.get_json(silent=True) or {}

        required = [
            "first_name",
            "last_name",
            "email",
            "username",
            "password",
        ]

        missing = [
            field for field in required
            if not str(data.get(field, "")).strip()
        ]

        if missing:
            return {
                "message": "Missing required fields: " + ", ".join(missing)
            }, 400

        existing = User.query.filter(
            (User.email == data["email"].strip()) |
            (User.username == data["username"].strip())
        ).first()

        if existing:
            return {"message": "Email or username already exists"}, 409

        datastore = current_app.extensions["trekmate_datastore"]
        staff_role = datastore.find_role("staff")

        if staff_role is None:
            return {"message": "Staff role not found"}, 500

        staff = datastore.create_user(
            first_name=data["first_name"].strip(),
            last_name=data["last_name"].strip(),
            email=data["email"].strip(),
            username=data["username"].strip(),
            password=hash_password(data["password"]),
            phone=data.get("phone"),
            active=True,
            roles=[staff_role],
        )

        profile = StaffProfile(
            user_id=staff.id,
            employee_id=data.get("employee_id"),
            position=data.get("position"),
            description=data.get("description"),
            experience=data.get("experience"),
        )

        db.session.add(profile)
        db.session.commit()

        return {
            "message": "Staff member created successfully",
            "id": staff.id,
            "name": f"{staff.first_name} {staff.last_name}".strip(),
            "email": staff.email,
        }, 201


class AdminUserListResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def get(self):
        """List all trekkers."""

        users = (
            User.query
            .join(User.roles)
            .filter(Role.name == "user")
            .order_by(User.first_name)
            .all()
        )

        return [
            {
                "id": user.id,
                "name": f"{user.first_name} {user.last_name}".strip(),
                "email": user.email,
                "phone": user.phone,
                "active": user.active,
                "blacklisted": user.blacklisted,
            }
            for user in users
        ], 200


class AdminUserToggleActiveResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def post(self, user_id):
        """Toggle a trekker's active status."""

        user = User.query.get(user_id)

        if user is None or not has_role(user, "user"):
            return {"message": "Trekker not found"}, 404

        if user.blacklisted:
            return {
                "message": "A blacklisted user cannot be reactivated"
            }, 400

        user.active = not user.active
        db.session.commit()

        return {
            "message": "User active status updated",
            "id": user.id,
            "active": user.active,
        }, 200


class AdminUserBlacklistResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def post(self, user_id):
        """Blacklist a trekker and deactivate their account."""

        user = User.query.get(user_id)

        if user is None or not has_role(user, "user"):
            return {"message": "Trekker not found"}, 404

        user.blacklisted = True
        user.active = False
        db.session.commit()

        return {
            "message": "User blacklisted successfully",
            "id": user.id,
            "active": user.active,
            "blacklisted": user.blacklisted,
        }, 200


class AdminBookingListResource(Resource):

    @auth_required("token")
    @roles_required("admin")
    def get(self):
        """List all bookings."""

        bookings = (
            Booking.query
            .join(User, Booking.user_id == User.id)
            .join(Slot, Booking.slot_id == Slot.id)
            .join(Trek, Slot.trek_id == Trek.id)
            .order_by(Booking.booking_date.desc())
            .all()
        )

        return [
            {
                "id": booking.id,
                "user_id": booking.user_id,
                "user_name": (
                    f"{booking.user.first_name} "
                    f"{booking.user.last_name}"
                ).strip(),
                "trek_name": booking.slot.trek.trek_name,
                "start_date": booking.slot.start_date.isoformat(),
                "end_date": booking.slot.end_date.isoformat(),
                "participants": booking.participants,
                "status": booking.status,
                "payment_status": booking.payment_status,
                "booking_date": (
                    booking.booking_date.isoformat()
                    if booking.booking_date else None
                ),
            }
            for booking in bookings
        ], 200
