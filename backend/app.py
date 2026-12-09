import os
from dotenv import load_dotenv
from flask import Flask, render_template
from flask_security import (
    Security,
    SQLAlchemyUserDatastore,
    hash_password,
)

from models import db, User, Role
from flask_restful import Api

from resources.treks import (
    TrekListResource,
    TrekDetailResource,
)

from resources.auth import RegisterResource, MeResource

from resources.bookings import BookingListResource, BookingCancelResource

from resources.admin import (
    AdminSummaryResource,
    AdminTrekListResource,
    AdminSlotCreateResource,
    AdminSlotStaffResource,
    AdminStaffResource,
    AdminUserListResource,
    AdminUserToggleActiveResource,
    AdminUserBlacklistResource,
    AdminBookingListResource
)

from resources.staff import (
    StaffSlotListResource,
    StaffSlotResource,
    StaffSlotParticipantsResource,
)

load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
ADMIN_EMAIL = "admin@trekmate.com"
ADMIN_PASSWORD = "admin123"


# 1. Create the Flask app and load configuration
app = Flask(__name__,
            static_folder=os.path.join(PROJECT_DIR, "frontend", "static"),
            template_folder=os.path.join(PROJECT_DIR, "frontend", "templates"),
)

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")
app.config["SECURITY_PASSWORD_SALT"] = os.getenv("SECURITY_PASSWORD_SALT")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(BASE_DIR, "trekmate.db")
app.config["SECURITY_CSRF_IGNORE_UNAUTH_ENDPOINTS"] = True
app.config["SECURITY_TOKEN_AUTHENTICATION_HEADER"] = "Authentication-Token"

# 2. Initialise SQLAlchemy
db.init_app(app)

# 3. Initialise Flask-Security
datastore = SQLAlchemyUserDatastore(db, User, Role)
security = Security(app, datastore)
app.extensions["trekmate_datastore"] = datastore

# Add API
api = Api(app, prefix="/api")
api.add_resource(TrekListResource, "/treks")
api.add_resource(TrekDetailResource, "/treks/<int:trek_id>")
api.add_resource(RegisterResource, "/register")
api.add_resource(MeResource, "/me")
api.add_resource(BookingListResource, "/bookings")
api.add_resource(BookingCancelResource, "/bookings/<int:booking_id>/cancel")
api.add_resource(AdminSummaryResource, "/admin/summary")
api.add_resource(AdminTrekListResource, "/admin/treks")
api.add_resource(AdminSlotCreateResource, "/admin/treks/<int:trek_id>/slots")
api.add_resource(AdminSlotStaffResource, "/admin/slots/<int:slot_id>/staff")
api.add_resource(AdminStaffResource, "/admin/staff")
api.add_resource(AdminUserListResource, "/admin/users")
api.add_resource(AdminUserToggleActiveResource, "/admin/users/<int:user_id>/toggle-active")
api.add_resource(AdminUserBlacklistResource, "/admin/users/<int:user_id>/blacklist")
api.add_resource(AdminBookingListResource, "/admin/bookings")
api.add_resource(StaffSlotListResource, "/staff/slots")
api.add_resource(StaffSlotResource, "/staff/slots/<int:slot_id>")
api.add_resource(
    StaffSlotParticipantsResource,
    "/staff/slots/<int:slot_id>/participants"
)

# route to index.html
@app.route("/")
def home():
    return render_template("index.html")

# 4. Create tables, roles, and the initial admin
def initialise_database():
    with app.app_context():
        db.create_all()

        # Create each role only if it does not exist
        for role_name in ("admin", "staff", "user"):
            if datastore.find_role(role_name) is None:
                datastore.create_role(name=role_name)

        admin_role = datastore.find_role("admin")

        # Create the admin only if this email does not exist
        admin = datastore.find_user(
            email=ADMIN_EMAIL
        )

        if admin is None:
            admin = datastore.create_user(
                username="admin",
                email=ADMIN_EMAIL,
                password=hash_password(
                    ADMIN_PASSWORD
                ),
                first_name="Admin",
                last_name="User",
                active=True,
                roles=[admin_role],
            )

        # Ensure the existing admin has the admin role
        elif admin_role not in admin.roles:
            datastore.add_role_to_user(admin, admin_role)

        db.session.commit()


initialise_database()


if __name__ == "__main__":
    app.run(debug=True)
