const AUTH_URL = "http://localhost:8001/api"; // Auth service runs on port 8001
const API_URL = "http://localhost:8002/api";  // Core service runs on port 8002

export async function register(username, email, password) {
  const res = await fetch(`${AUTH_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password })
  });
  return await res.json();
}

export async function login(email, password) {
  const res = await fetch(`${AUTH_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  return await res.json();
}

export async function getMe(token) {
  const res = await fetch(`${AUTH_URL}/me`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return await res.json();
}

export async function checkProfileStatus(token) {
  const res = await fetch(`${API_URL}/profile/status`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return await res.json();
}

export async function updateProfile(profileData, token) {
  const res = await fetch(`${API_URL}/update_profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body: JSON.stringify(profileData)
  });
  return res; // Return the full response to check .ok status
}

export async function getSubscriptions(token) {
  const res = await fetch(`${API_URL}/subscriptions`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return await res.json();
}

export async function addSubscription(subData, token) {
  const res = await fetch(`${API_URL}/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body: JSON.stringify(subData)
  });
  return await res.json();
}

export async function deleteSubscription(subId, token) {
  await fetch(`${API_URL}/subscriptions/${subId}`, {
    method: "DELETE",
    headers: { "Authorization": `Bearer ${token}` }
  });
}

export async function getGoals(token) {
  const res = await fetch(`${API_URL}/goals`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return await res.json();
}

export async function upsertGoal(goalData, token) {
  const res = await fetch(`${API_URL}/goals`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body: JSON.stringify(goalData)
  });
  return await res.json();
}

export async function getGoogleLoginUrl() {
  const res = await fetch(`${AUTH_URL}/google/login`);
  return await res.json();
}
