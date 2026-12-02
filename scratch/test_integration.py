import requests

BASE_URL = "http://127.0.0.1:2003/api/v1"

def test_api_integration():
    print("1. Testing unauthenticated /preferences (should be 401)...")
    res = requests.get(f"{BASE_URL}/preferences")
    print(f"Status: {res.status_code}")
    assert res.status_code == 401, f"Expected 401, got {res.status_code}"

    print("\n2. Testing unauthenticated /jobs/stats...")
    res = requests.get(f"{BASE_URL}/jobs/stats")
    print(f"Status: {res.status_code}, Stats: {res.json()}")
    assert res.status_code == 200

    print("\n3. Testing login for santhu@developer.com...")
    login_res = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "santhu@developer.com",
        "password": "password123"
    })
    print(f"Status: {login_res.status_code}")
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    print("\n4. Testing authenticated /preferences with JWT...")
    pref_res = requests.get(f"{BASE_URL}/preferences", headers=headers)
    print(f"Status: {pref_res.status_code}, Target Role: {pref_res.json().get('target_role')}")
    assert pref_res.status_code == 200

    print("\n5. Testing /jobs/stats with JWT for user...")
    stats_res = requests.get(f"{BASE_URL}/jobs/stats", headers=headers)
    print(f"Status: {stats_res.status_code}, Stats: {stats_res.json()}")
    assert stats_res.status_code == 200

    print("\n6. Testing toggle save for job ID 1...")
    save_res = requests.post(f"{BASE_URL}/jobs/1/save", headers=headers)
    print(f"Status: {save_res.status_code}, Response: {save_res.json()}")
    assert save_res.status_code == 200

    print("\n7. Testing apply for job ID 1...")
    apply_res = requests.post(f"{BASE_URL}/jobs/1/apply", headers=headers)
    print(f"Status: {apply_res.status_code}, Response: {apply_res.json()}")
    assert apply_res.status_code == 200

    print("\n8. Testing unapply for job ID 1...")
    unapply_res = requests.post(f"{BASE_URL}/jobs/1/apply?unapply=true", headers=headers)
    print(f"Status: {unapply_res.status_code}, Response: {unapply_res.json()}")
    assert unapply_res.status_code == 200

    print("\n9. Testing direct apply-email endpoint (send_to_self simulation)...")
    email_res = requests.post(f"{BASE_URL}/jobs/1/apply-email", headers=headers, json={
        "recipient_email": "santhu@developer.com",
        "send_to_self": True,
        "custom_cover_letter": "Hello from automated test!"
    })
    print(f"Status: {email_res.status_code}, Response: {email_res.json()}")
    assert email_res.status_code == 200

    print("\n ALL INTEGRATION ENDPOINTS TESTED AND PASSING!")

if __name__ == "__main__":
    test_api_integration()
