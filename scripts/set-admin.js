// Run locally after installing firebase-admin and setting GOOGLE_APPLICATION_CREDENTIALS
// to the teacher-owned Firebase service-account JSON file.
// Usage: node scripts/set-admin.js teacher-email@example.com
const {initializeApp, applicationDefault} = require("firebase-admin/app");
const {getAuth} = require("firebase-admin/auth");
initializeApp({credential: applicationDefault()});
(async()=>{
  const email=process.argv[2];
  if(!email) throw new Error("Usage: node scripts/set-admin.js teacher-email@example.com");
  const user=await getAuth().getUserByEmail(email);
  await getAuth().setCustomUserClaims(user.uid,{admin:true});
  console.log("Admin role assigned to",email,". Sign out and sign in again.");
  process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});