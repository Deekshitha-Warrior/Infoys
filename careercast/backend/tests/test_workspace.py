"""Security changes must revoke old sessions; support must remain account scoped."""
from test_flow import client, account


def test_password_change_rejects_weak_wrong_and_revokes_old_sessions(client):
    headers = account(client)
    endpoint = "/api/workspace/password"
    payload = {"current_password": "testing123", "new_password": "Better-pass7", "confirm_password": "Better-pass7"}
    assert client.post(endpoint, json=payload).status_code == 401
    for weak in ["short", "alllowercase9", "NOLOWERCASE9!", "NoNumbers!", "NoSymbols9"]:
        assert client.post(endpoint, headers=headers, json={**payload, "new_password":weak, "confirm_password":weak}).status_code == 422
    assert client.post(endpoint, headers=headers, json={**payload, "current_password":"incorrect"}).status_code == 400
    assert client.post(endpoint, headers=headers, json={**payload,"confirm_password":"different"}).status_code == 422
    # Another independently issued session must be invalidated too.
    second = client.post("/api/auth/login", json={"email":"test@example.com","password":"testing123"}).json()
    assert client.post(endpoint, headers=headers, json=payload).status_code == 200
    assert client.get("/api/profile/me", headers=headers).status_code == 401
    assert client.get("/api/profile/me", headers={"Authorization":f"Bearer {second['access_token']}"}).status_code == 401
    assert client.post("/api/auth/login", json={"email":"test@example.com","password":"testing123"}).status_code == 401
    new = client.post("/api/auth/login", json={"email":"test@example.com","password":"Better-pass7"}).json()
    fresh = {"Authorization":f"Bearer {new['access_token']}"}
    assert client.get("/api/profile/me",headers=fresh).status_code == 200
    assert "password_changed" in [r["event"] for r in client.get("/api/workspace/activity",headers=fresh).json()]


def test_sign_out_all_is_account_scoped(client):
    alice,bob=account(client),account(client,"bob@example.com")
    assert client.post("/api/workspace/sign-out-all",headers=alice).status_code==200
    assert client.get("/api/profile/me",headers=alice).status_code==401
    assert client.get("/api/profile/me",headers=bob).status_code==200


def test_support_tickets_and_activity_are_private(client):
    alice,bob=account(client),account(client,"bob@example.com")
    path="/api/workspace/tickets"
    assert client.get(path).status_code==401
    assert client.post(path,headers=alice,json={"subject":"   ","message":"            "}).status_code==422
    created=client.post(path,headers=alice,json={"subject":"Report export","message":"My report does not download."})
    assert created.status_code==201
    ticket=created.json()
    assert len(client.get(path,headers=alice).json())==1
    assert client.get(path,headers=bob).json()==[]
    close=f"{path}/{ticket['ticket_id']}/close"
    assert client.post(close,headers=bob).status_code==404
    assert client.post(close,headers=alice).json()["status"]=="closed"
    activity=client.get("/api/workspace/activity",headers=alice).json()
    assert all("password" not in row and "user_id" not in row for row in activity)


def test_product_feedback_validates_ratings_without_claiming_model_acceptance(client):
    headers=account(client)
    path="/api/workspace/feedback"
    payload={"rating":5,"category":"usability","comment":"The resources are useful."}
    assert client.post(path,json=payload).status_code==401
    for invalid in [True,0,6,"5"]:
        assert client.post(path,headers=headers,json={**payload,"rating":invalid}).status_code==422
    assert client.post(path,headers=headers,json={**payload,"category":"benchmark-pass"}).status_code==422
    assert client.post(path,headers=headers,json=payload).json()=={"saved":True}
