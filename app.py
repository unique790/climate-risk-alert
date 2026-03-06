import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_health():
    response = requests.get(f"{BASE_URL}/health")
    print("Health Check:", response.json())

def test_register():
    user_data = {
        "name": "John Doe",
        "phone": "+1234567890",
        "email": "john@example.com",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "locationMethod": "gps"
    }
    response = requests.post(f"{BASE_URL}/register", json=user_data)
    print("Register:", response.json())

def test_send_alert():
    alert_data = {
        "title": "Severe Thunderstorm Warning",
        "description": "High winds and heavy rainfall expected",
        "severity": "high",
        "affectedArea": "New York City",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "radiusKm": 10
    }
    response = requests.post(f"{BASE_URL}/send-alert", json=alert_data)
    print("Send Alert:", response.json())

if __name__ == "__main__":
    test_health()
    test_register()
    test_send_alert()