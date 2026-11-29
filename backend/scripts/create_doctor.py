import sqlite3
from getpass import getpass

from pydantic import ValidationError

from app.database import initialize_database
from app.schemas.auth import DoctorRegisterRequest
from app.repositories.auth import (
    create_doctor,
    get_auth_profile,
)


def main():
    initialize_database()

    print("\n=== VoiceRx Doctor Provisioning ===\n")

    full_name = input("Doctor name: ").strip()
    email = input("Email: ").strip()
    phone = input("Phone (+91XXXXXXXXXX): ").strip()
    clinic_name = input("Clinic name: ").strip()
    registration_number = input(
        "Medical registration number: "
    ).strip()

    password = getpass("Password: ")
    confirm_password = getpass("Confirm password: ")

    if password != confirm_password:
        print("Passwords do not match.")
        return

    try:
        request = DoctorRegisterRequest(
            full_name=full_name,
            email=email,
            phone=phone,
            clinic_name=clinic_name,
            registration_number=registration_number,
            password=password,
        )

        user_id = create_doctor(request)
        profile = get_auth_profile(user_id)

        print("\nDoctor account created successfully!")
        print(f"Doctor ID: {profile.doctor.doctor_id}")
        print(f"Name: {profile.doctor.full_name}")
        print(f"Email: {profile.user.email}")
        print(f"Clinic: {profile.doctor.clinic_name}")

    except ValidationError as exc:
        print("\nInvalid registration details.")

        for error in exc.errors():
            field = ".".join(map(str, error["loc"]))
            print(f"{field}: {error['msg']}")

    except sqlite3.IntegrityError:
        print("\nAn account with these details already exists.")


if __name__ == "__main__":
    main()