
from datetime import date, datetime, timedelta

from flask_security import hash_password

from app import app, db, datastore, initialise_database, ADMIN_EMAIL

from models import (
    User,
    Role,
    StaffProfile,
    Certification,
    Trek,
    Slot,
    Booking,
    Review,
)


with app.app_context():

    # --------------------------------------------------
    # 1. Reset the database and recreate roles + admin
    # --------------------------------------------------
    db.drop_all()
    initialise_database()

    admin_role = datastore.find_role("admin")
    staff_role = datastore.find_role("staff")
    user_role = datastore.find_role("user")

    today = date.today()
    now = datetime.now()

    # --------------------------------------------------
    # 2. Create 5 trekkers
    #    - One deactivated account
    #    - One blacklisted account
    # --------------------------------------------------
    user1 = datastore.create_user(
        first_name="Anuja",
        last_name="V",
        email="anuja@example.com",
        phone="+919876543210",
        address="Bangalore, Karnataka",
        age=35,
        gender="Female",
        height=165.0,
        weight=60.0,
        activities="Running, Trekking, Mountaineering",
        experience="Completed BMC and climbed Lobuche East",
        username="anuja",
        password=hash_password("trekker123"),
        active=True,
        blacklisted=False,
        roles=[user_role],
    )

    user2 = datastore.create_user(
        first_name="Rahul",
        last_name="Sharma",
        email="rahul@example.com",
        phone="+919876500001",
        address="Delhi",
        age=29,
        gender="Male",
        height=175.0,
        weight=72.0,
        activities="Trekking",
        experience="Completed several Himalayan treks",
        username="rahul",
        password=hash_password("rahul123"),
        active=False,
        blacklisted=False,
        roles=[user_role],
    )

    user3 = datastore.create_user(
        first_name="Priya",
        last_name="Menon",
        email="priya@example.com",
        phone="+919876500002",
        address="Chennai",
        age=31,
        gender="Female",
        height=162.0,
        weight=58.0,
        activities="Running, Hiking",
        experience="Beginner trekker",
        username="priya",
        password=hash_password("priya123"),
        active=True,
        blacklisted=True,
        roles=[user_role],
    )

    user4 = datastore.create_user(
        first_name="Karan",
        last_name="Mehta",
        email="karan@example.com",
        phone="+919876500003",
        address="Mumbai",
        age=32,
        gender="Male",
        height=178.0,
        weight=75.0,
        activities="Hiking, Cycling",
        experience="Completed treks in Uttarakhand",
        username="karan",
        password=hash_password("karan123"),
        active=True,
        blacklisted=False,
        roles=[user_role],
    )

    user5 = datastore.create_user(
        first_name="Meera",
        last_name="Iyer",
        email="meera@example.com",
        phone="+919876500004",
        address="Bengaluru",
        age=27,
        gender="Female",
        height=160.0,
        weight=55.0,
        activities="Trekking, Photography",
        experience="Completed beginner and moderate treks",
        username="meera",
        password=hash_password("meera123"),
        active=True,
        blacklisted=False,
        roles=[user_role],
    )

    # --------------------------------------------------
    # 3. Create 3 staff users
    # --------------------------------------------------
    staff_user1 = datastore.create_user(
        first_name="Dawa",
        last_name="Lama",
        email="dawa@example.com",
        phone="+9779812345678",
        username="dawa",
        password=hash_password("dawa123"),
        active=True,
        blacklisted=False,
        roles=[staff_role],
    )

    staff_user2 = datastore.create_user(
        first_name="Lakpa",
        last_name="Sherpa",
        email="lakpa@example.com",
        phone="+977981111111",
        username="lakpa",
        password=hash_password("lakpa123"),
        active=True,
        blacklisted=False,
        roles=[staff_role],
    )

    staff_user3 = datastore.create_user(
        first_name="Nima",
        last_name="Sherpa",
        email="nima@example.com",
        phone="+977982222222",
        username="nima",
        password=hash_password("nima123"),
        active=True,
        blacklisted=False,
        roles=[staff_role],
    )

    db.session.commit()

    # --------------------------------------------------
    # 4. Create staff profiles
    # --------------------------------------------------
    staff1 = StaffProfile(
        user_id=staff_user1.id,
        employee_id="TEST001",
        position="Lead Guide",
        description="Experienced high-altitude trekking guide.",
        img="dawa.jpg",
        experience="10 years guiding in the Khumbu region.",
    )

    staff2 = StaffProfile(
        user_id=staff_user2.id,
        employee_id="TEST002",
        position="Assistant Guide",
        description="Experienced trekking assistant.",
        img="lakpa.jpg",
        experience="Assisted on Everest Base Camp treks.",
    )

    staff3 = StaffProfile(
        user_id=staff_user3.id,
        employee_id="TEST003",
        position="Lead Guide",
        description="High-altitude expedition guide.",
        img="nima.jpg",
        experience="12 years guiding expeditions.",
    )

    db.session.add_all([staff1, staff2, staff3])
    db.session.commit()

    # --------------------------------------------------
    # 5. Create certificates
    #    Staff 1 has two certificates
    # --------------------------------------------------
    certificates = [
        Certification(
            staff_profile_id=staff1.id,
            cert_type="BMC",
            institute="NIMAS",
            year=2018,
            grade="A",
        ),
        Certification(
            staff_profile_id=staff1.id,
            cert_type="AMC",
            institute="NIMAS",
            year=2019,
            grade="A",
        ),
        Certification(
            staff_profile_id=staff2.id,
            cert_type="BMC",
            institute="HMI",
            year=2022,
            grade="A",
        ),
        Certification(
            staff_profile_id=staff3.id,
            cert_type="BMC",
            institute="NIMAS",
            year=2017,
            grade="A",
        ),
        Certification(
            staff_profile_id=staff3.id,
            cert_type="AMC",
            institute="NIMAS",
            year=2018,
            grade="A",
        ),
        Certification(
            staff_profile_id=staff3.id,
            cert_type="SAR",
            institute="NIMAS",
            year=2019,
            grade="A",
        ),
    ]

    db.session.add_all(certificates)

    # --------------------------------------------------
    # 6. Create 4 treks
    #    2 Approved, 1 Pending, 1 Archived
    # --------------------------------------------------
    trek1 = Trek(
        trek_name="Everest Base Camp",
        country="Nepal",
        region="Khumbu",
        duration=14,
        difficulty="Hard",
        itinerary="Lukla -> Namche -> Tengboche -> Dingboche -> EBC",
        image="ebc.jpg",
        status="Approved",
    )

    trek2 = Trek(
        trek_name="Annapurna Base Camp",
        country="Nepal",
        region="Annapurna",
        duration=10,
        difficulty="Moderate",
        itinerary="Pokhara -> Chhomrong -> ABC",
        image="abc.jpg",
        status="Approved",
    )

    trek3 = Trek(
        trek_name="Kedarkantha",
        country="India",
        region="Uttarakhand",
        duration=6,
        difficulty="Easy",
        itinerary="Sankri -> Juda Ka Talab -> Summit",
        image="kedarkantha.jpg",
        status="Pending",
    )

    trek4 = Trek(
        trek_name="Langtang Valley",
        country="Nepal",
        region="Langtang",
        duration=8,
        difficulty="Hard",
        itinerary="Syabrubesi -> Lama Hotel -> Kyanjin Gompa",
        image="langtang.jpg",
        status="Archived",
    )

    db.session.add_all([trek1, trek2, trek3, trek4])
    db.session.commit()

    # --------------------------------------------------
    # 7. Create slots
    # --------------------------------------------------

    # Slot 1: Already finished
    completed_slot = Slot(
        trek_id=trek4.id,
        batch_name="Completed Historical Batch",
        start_date=today - timedelta(days=trek4.duration + 10),
        capacity=12,
        status="Completed",
        staff_id=staff_user1.id,
    )

    # Slot 2: Starts tomorrow, for reminder testing
    tomorrow_slot = Slot(
        trek_id=trek1.id,
        batch_name="Tomorrow's Batch",
        start_date=today + timedelta(days=1),
        capacity=12,
        status="Open",
        staff_id=staff_user1.id,
    )

    # Slot 3: Exactly full when active bookings are counted
    full_slot = Slot(
        trek_id=trek2.id,
        batch_name="Fully Booked Batch",
        start_date=today + timedelta(days=30),
        capacity=4,
        status="Open",
        staff_id=staff_user3.id,
    )

    # Slot 4: Closed, so new bookings should be rejected
    closed_slot = Slot(
        trek_id=trek1.id,
        batch_name="Closed Batch",
        start_date=today + timedelta(days=45),
        capacity=12,
        status="Closed",
        staff_id=staff_user2.id,
    )

    # Slot 5: Open but has no assigned staff
    unassigned_slot = Slot(
        trek_id=trek2.id,
        batch_name="Unassigned Staff Batch",
        start_date=today + timedelta(days=60),
        capacity=10,
        status="Open",
        staff_id=None,
    )

    db.session.add_all([
        completed_slot,
        tomorrow_slot,
        full_slot,
        closed_slot,
        unassigned_slot,
    ])
    db.session.commit()

    # --------------------------------------------------
    # 8. Create bookings
    #    All three statuses + cancellation and rebooking
    # --------------------------------------------------

    # Completed booking for trekking history and reviews
    booking1 = Booking(
        user_id=user1.id,
        slot_id=completed_slot.id,
        participants=1,
        emergency_contact="Ramesh V",
        emergency_phone="+919999999999",
        offloading=False,
        food_preference="Vegetarian",
        comments="Enjoyed the trek.",
        status="Completed",
        payment_status="Paid",
        booking_date=now - timedelta(days=30),
    )

    # Tomorrow's slot: regular booked reservation
    booking2 = Booking(
        user_id=user1.id,
        slot_id=tomorrow_slot.id,
        participants=1,
        emergency_contact="Anita Sharma",
        emergency_phone="+919999111111",
        offloading=False,
        food_preference="Vegetarian",
        comments="",
        status="Booked",
        payment_status="Paid",
        booking_date=now - timedelta(days=10),
    )

    # Exactly-full slot: three participants in one booking
    booking3 = Booking(
        user_id=user4.id,
        slot_id=full_slot.id,
        participants=3,
        emergency_contact="Ravi Mehta",
        emergency_phone="+919999222222",
        offloading=True,
        food_preference="Non-Vegetarian",
        comments="Need rental equipment.",
        status="Booked",
        payment_status="Paid",
        booking_date=now - timedelta(days=5),
    )

    # The second booking fills the remaining capacity.
    booking4 = Booking(
        user_id=user5.id,
        slot_id=full_slot.id,
        participants=1,
        emergency_contact="Suresh Iyer",
        emergency_phone="+919999333333",
        offloading=False,
        food_preference="Vegetarian",
        comments="",
        status="Booked",
        payment_status="Paid",
        booking_date=now - timedelta(days=4),
    )

    # Cancellation followed by a new booking for the same slot.
    # The cancelled booking must not count towards capacity.
    cancelled_booking = Booking(
        user_id=user5.id,
        slot_id=unassigned_slot.id,
        participants=2,
        emergency_contact="Meera Contact",
        emergency_phone="+919999444444",
        offloading=False,
        food_preference="Vegetarian",
        comments="Original booking, subsequently cancelled.",
        status="Cancelled",
        payment_status="Unpaid",
        booking_date=now - timedelta(days=3),
    )

    rebooked_booking = Booking(
        user_id=user5.id,
        slot_id=unassigned_slot.id,
        participants=2,
        emergency_contact="Meera Contact",
        emergency_phone="+919999444444",
        offloading=False,
        food_preference="Vegetarian",
        comments="Rebooked after cancellation.",
        status="Booked",
        payment_status="Unpaid",
        booking_date=now - timedelta(days=2),
    )

    db.session.add_all([
        booking1,
        booking2,
        booking3,
        booking4,
        cancelled_booking,
        rebooked_booking,
    ])
    db.session.commit()

    # --------------------------------------------------
    # 9. Create a review for a completed booking
    # --------------------------------------------------
    review1 = Review(
        booking_id=booking1.id,
        message="Excellent guides and a well-organised trek.",
        rating=5,
    )

    db.session.add(review1)
    db.session.commit()

    # --------------------------------------------------
    # 10. Print a short summary
    # --------------------------------------------------
    print("Database reset and seeded successfully.")
    print(f"Roles: {Role.query.count()}")
    print(f"Trekkers: {User.query.filter(User.roles.any(name='user')).count()}")
    print(f"Staff profiles: {StaffProfile.query.count()}")
    print(f"Treks: {Trek.query.count()}")
    print(f"Slots: {Slot.query.count()}")
    print(f"Bookings: {Booking.query.count()}")
    print(f"Reviews: {Review.query.count()}")
    print(f"Admin email: {ADMIN_EMAIL}")
