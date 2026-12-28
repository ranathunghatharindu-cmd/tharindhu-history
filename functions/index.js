const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {initializeApp} = require("firebase-admin/app");
const {getAuth} = require("firebase-admin/auth");
const {getFirestore, FieldValue} = require("firebase-admin/firestore");
initializeApp();

exports.createStudentAccount = onCall(async (request) => {
  if (!request.auth || request.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }
  const {name, email, password, school="", district="", year="2027"} = request.data || {};
  if (!name || !email || !password || String(password).length < 8) {
    throw new HttpsError("invalid-argument", "Name, email and password (8+ characters) are required.");
  }
  try {
    const user = await getAuth().createUser({
      email: String(email).trim().toLowerCase(),
      password: String(password),
      displayName: String(name).trim(),
      emailVerified: false
    });
    const studentId = "HIS-" + user.uid.slice(0, 6).toUpperCase();
    await getFirestore().doc(`students/${user.uid}`).set({
      name: String(name).trim(), email: String(email).trim().toLowerCase(),
      school: String(school), district: String(district), year: String(year),
      studentId, role: "student", createdAt: FieldValue.serverTimestamp()
    });
    return {uid: user.uid, studentId};
  } catch (e) {
    throw new HttpsError("already-exists", e.message || "Could not create student.");
  }
});