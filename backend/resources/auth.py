
import re

from flask import request, current_app
from flask_restful import Resource
from flask_security import (
    auth_required,
    roles_required,
    current_user,
    hash_password,
)
from models import db

class RegisterResource(Resource):
    def post(self):

        datastore = current_app.extensions["security"].datastore

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return {"message": "A JSON request body is required."}, 400

        required_fields = [
            "first_name",
            "last_name",
            "email",
            "username",
            "password",
            "phone",
        ]

        missing = [
            field for field in required_fields
            if not isinstance(data.get(field), str)
            or not data[field].strip()
        ]

        if missing:
            return {
                "message": "Missing or empty required fields.",
                "fields": missing,
            }, 400

        email = data["email"].strip().lower()
        username = data["username"].strip()
        password = data["password"]

        # Basic email format check
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            return {"message": "Invalid email address."}, 400

        if len(password) < 5:
            return {
                "message": "Password must be at least 5 characters."
            }, 400

        if datastore.find_user(email=email):
            return {"message": "Email is already registered."}, 409

        if datastore.find_user(username=username):
            return {"message": "Username is already taken."}, 409

        user_role = datastore.find_role("user")

        if user_role is None:
            return {"message": "User role is not configured."}, 500

        user = datastore.create_user(
            first_name=data["first_name"].strip(),
            last_name=data["last_name"].strip(),
            email=email,
            username=username,
            phone=data["phone"].strip(),
            password=hash_password(password),
            active=True,
            blacklisted=False,
            roles=[user_role],
        )

        db.session.commit()

        return {
            "message": "Registration successful.",
            "user": {
                "id": user.id,
                "name": f"{user.first_name} {user.last_name}",
                "email": user.email,
                "roles": [role.name for role in user.roles],
            },
        }, 201


class MeResource(Resource):
    @auth_required("token")
    def get(self):
        return {
            "id": current_user.id,
            "name": (
                f"{current_user.first_name} "
                f"{current_user.last_name}"
            ).strip(),
            "email": current_user.email,
            "roles": [role.name for role in current_user.roles],
        }, 200


class AdminPingResource(Resource):
    @auth_required("token")
    @roles_required("admin")
    def get(self):
        return {"ok": True}, 200


class StaffPingResource(Resource):
    @auth_required("token")
    @roles_required("staff")
    def get(self):
        return {"ok": True}, 200
