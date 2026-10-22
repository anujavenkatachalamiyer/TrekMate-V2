
from datetime import datetime, timedelta

from flask_security import UserMixin, RoleMixin
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import CheckConstraint, func
db = SQLAlchemy()


# Many-to-many association table: users <-> roles
roles_users = db.Table(
    "roles_users",
    db.Column(
        "user_id", db.Integer,
        db.ForeignKey("user.id"),
        primary_key=True,
    ),
    db.Column(
        "role_id", db.Integer,
        db.ForeignKey("role.id"),
        primary_key=True,
    ),
)


class User(db.Model, UserMixin):
    __tablename__ = "user"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    fs_uniquifier = db.Column(db.String(255), unique=True, nullable=False)

    # Personal information
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    age = db.Column(db.Integer)
    gender = db.Column(db.String(10))
    height = db.Column(db.Float)
    weight = db.Column(db.Float)
    activities = db.Column(db.Text)
    experience = db.Column(db.Text)

    # Login credentials
    username = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)

    # Account status
    active = db.Column(db.Boolean, default=True, nullable=False)
    blacklisted = db.Column(db.Boolean, default=False, nullable=False)

    # Timestamp
    created_at = db.Column(db.DateTime, default=datetime.now, nullable=False)

    # Relationships
    roles = db.relationship(
        "Role",
        secondary=roles_users,
        back_populates="users",
    )

    bookings = db.relationship(
        "Booking",
        back_populates="user",
    )

    staff_profile = db.relationship(
        "StaffProfile",
        back_populates="user",
        uselist=False,
    )

    assigned_slots = db.relationship(
        "Slot",
        back_populates="staff",
        foreign_keys="Slot.staff_id",
    )


class Role(db.Model, RoleMixin):
    __tablename__ = "role"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.Text)

    # Matching side of User.roles
    users = db.relationship(
        "User",
        secondary=roles_users,
        back_populates="roles",
    )


class StaffProfile(db.Model):
    __tablename__ = "staff_profile"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    # One staff profile per user
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("user.id"),
        unique=True,
        nullable=False,
    )

    employee_id = db.Column(db.String(20), unique=True)
    position = db.Column(db.String(100))
    description = db.Column(db.Text)
    img = db.Column(db.String(255))
    experience = db.Column(db.Text)

    # Relationships
    user = db.relationship(
        "User",
        back_populates="staff_profile",
    )

    certifications = db.relationship(
        "Certification",
        back_populates="staff_profile",
        cascade="all, delete-orphan",
    )


class Certification(db.Model):
    __tablename__ = "certification"

    __table_args__ = (
        CheckConstraint(
            "cert_type IN ('BMC', 'AMC', 'SAR', 'MOI')",
            name="check_certification_type",
        ),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    staff_profile_id = db.Column(
        db.Integer,
        db.ForeignKey("staff_profile.id"),
        nullable=False,
    )

    # One row per certificate
    cert_type = db.Column(db.String(10), nullable=False)
    institute = db.Column(db.String(100))
    year = db.Column(db.Integer)
    grade = db.Column(db.String(20))
    certificate_file = db.Column(db.String(255))

    staff_profile = db.relationship(
        "StaffProfile",
        back_populates="certifications",
    )


class Trek(db.Model):
    __tablename__ = "treks"

    __table_args__ = (
        CheckConstraint(
            "difficulty IN ('Easy', 'Moderate', 'Hard')",
            name="check_trek_difficulty",
        ),
        CheckConstraint(
            "status IN ('Pending', 'Approved', 'Archived')",
            name="check_trek_status",
        ),
        CheckConstraint(
            "duration > 0",
            name="check_trek_duration",
        ),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    trek_name = db.Column(db.String(100), nullable=False)
    country = db.Column(db.String(50), nullable=False)
    region = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.Integer, nullable=False)
    difficulty = db.Column(db.String(20), nullable=False)

    itinerary = db.Column(db.Text)
    image = db.Column(db.String(255))

    status = db.Column(
        db.String(20),
        default="Pending",
        nullable=False,
    )

    slots = db.relationship(
        "Slot",
        back_populates="trek",
    )


class Slot(db.Model):
    __tablename__ = "slots"

    __table_args__ = (
        CheckConstraint(
            "status IN ('Open', 'Closed', 'Ongoing', 'Completed')",
            name="check_slot_status",
        ),
        CheckConstraint(
            "capacity > 0",
            name="check_slot_capacity",
        ),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    trek_id = db.Column(
        db.Integer,
        db.ForeignKey("treks.id"),
        nullable=False,
    )

    batch_name = db.Column(db.String(50))
    start_date = db.Column(db.Date, nullable=False)
    capacity = db.Column(db.Integer, nullable=False)

    status = db.Column(
        db.String(20),
        default="Open",
        nullable=False,
    )

    # Optional assigned staff member
    staff_id = db.Column(
        db.Integer,
        db.ForeignKey("user.id"),
        nullable=True,
    )

    # Relationships
    trek = db.relationship(
        "Trek",
        back_populates="slots",
    )

    staff = db.relationship(
        "User",
        back_populates="assigned_slots",
        foreign_keys=[staff_id],
    )

    bookings = db.relationship(
        "Booking",
        back_populates="slot",
    )

    # Calculated end date; not stored in the database
    @property
    def end_date(self):
        if self.start_date is None or self.trek is None:
            return None

        return self.start_date + timedelta(days=self.trek.duration - 1)

    # Calculated availability

    @property
    def available(self):
        booked_participants = (
            db.session.query(
                func.coalesce(func.sum(Booking.participants), 0)
            )
            .filter(
                Booking.slot_id == self.id,
                Booking.status == "Booked",
            )
            .scalar()
        )

        return self.capacity - booked_participants

class Booking(db.Model):
    __tablename__ = "bookings"

    __table_args__ = (
        CheckConstraint(
            "status IN ('Booked', 'Cancelled', 'Completed')",
            name="check_booking_status",
        ),
        CheckConstraint(
            "payment_status IN ('Unpaid', 'Paid')",
            name="check_payment_status",
        ),
        CheckConstraint(
            "participants > 0",
            name="check_booking_participants",
        ),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("user.id"),
        nullable=False,
    )

    slot_id = db.Column(
        db.Integer,
        db.ForeignKey("slots.id"),
        nullable=False,
    )

    participants = db.Column(
        db.Integer,
        nullable=False,
        default=1,
    )

    emergency_contact = db.Column(db.String(100))
    emergency_phone = db.Column(db.String(20))
    offloading = db.Column(db.Boolean, default=False, nullable=False)
    food_preference = db.Column(
        db.String(20),
        default="Vegetarian",
    )
    comments = db.Column(db.Text)

    status = db.Column(
        db.String(20),
        default="Booked",
        nullable=False,
    )

    payment_status = db.Column(
        db.String(20),
        default="Unpaid",
        nullable=False,
    )

    booking_date = db.Column(
        db.DateTime,
        default=datetime.now,
        nullable=False,
    )

    # Relationships
    user = db.relationship(
        "User",
        back_populates="bookings",
    )

    slot = db.relationship(
        "Slot",
        back_populates="bookings",
    )

    review = db.relationship(
        "Review",
        back_populates="booking",
        uselist=False,
    )


class Review(db.Model):
    __tablename__ = "reviews"

    __table_args__ = (
        CheckConstraint(
            "rating IS NULL OR rating BETWEEN 1 AND 5",
            name="check_review_rating",
        ),
    )

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    booking_id = db.Column(
        db.Integer,
        db.ForeignKey("bookings.id"),
        unique=True,
        nullable=False,
    )

    message = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Integer)

    booking = db.relationship(
        "Booking",
        back_populates="review",
    )
