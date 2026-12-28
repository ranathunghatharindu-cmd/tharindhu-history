වැඩියෙන් වැඩ කරන ඉතිහාසය — Firebase Website Project
===================================================

මෙය browser localStorage demo එකක් නොවේ. Firebase Authentication, Firestore,
Cloud Storage සහ Cloud Functions භාවිතා කරන සැබෑ online website source project එකකි.
නමුත් Firebase project එකට deploy/configure කරන තුරු live website එකක් නොවේ.

දැනගත යුතුයි
------------
1. Firebase project එක ගුරුතුමාගේ පාලනයේ තිබිය යුතුය.
2. Firebase config values public web config වේ; ඒවා තනිවම password නොවේ.
   ආරක්ෂාව Firestore/Storage Rules සහ Admin custom claim මත රඳා පවතී.
3. Service account JSON/password/private key-ийг чат හෝ public website එකට မပို့න්න.
4. සිසුන්ගේ ඡායාරූප/පුද්ගලික තොරතුරු එකතු කිරීමට පෙර ගුරුතුමා සහ අවශ්‍ය නම්
   දෙමාපිය/භාරකරු අනුමැතිය ලබාගන්න. සැබෑ සිසුන්ගේ දත්ත public demo එකකට දාන්න එපා.

SETUP (ගුරුතුමාගේ අවසරය සහිත වැඩිහිටි/ගුරුතුමා විසින්)
------------------------------------------------------
A. Firebase Console එකේ project එකක් සාදන්න.
   Authentication > Sign-in method > Email/Password enable කරන්න.
   Firestore Database එකක් සහ Storage bucket එකක් සාදන්න.
   Project settings > Your apps > Web app එකක් register කරන්න.

B. public/firebase-config.js එකේ placeholder values වෙනුවට Web App config values දාන්න.
   Project ID එක hosting config එකටත් යොදන්න.

C. Firebase CLI install කර sign in කරන්න. Project folder එකේ:
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore:rules,storage,functions,hosting

D. පළමු Teacher/Admin account එක Authentication > Users තුළින් සාදන්න.
   Admin custom claim එක දීමට local machine එකේ Firebase Admin SDK service account
   භාවිතා කර scripts/set-admin.js run කරන්න. Service account JSON එක project folder,
   GitHub හෝ public hosting තුළ තබන්න එපා.
   (Node.js install කර project root එකේ: npm install firebase-admin
    GOOGLE_APPLICATION_CREDENTIALS=/private/path/service-account.json
    node scripts/set-admin.js teacher-email@example.com)
   ඉන්පසු sign out / sign in කරන්න.

E. Admin Dashboard එකෙන් සිසුන්ගේ accounts සාදන්න. Student email/password
   ආරක්ෂිතව ලබාදෙන්න. සිසුවාට පළමු login එකෙන් පසු password වෙනස් කිරීමට
   උපදෙස් දෙන්න. Admin password එක කිසිවිටෙක සිසුන්ට දෙන්න එපා.

Included
--------
- Responsive blue/white animated landing page
- Teacher profile section (teacher image can be added as a later public asset)
- Firebase Email/Password login
- Individual student profiles and photo upload
- Student-only personal results
- Teacher/admin dashboard
- Student account creation through secure callable Cloud Function
- MCQ / Structured / Essay marks
- Announcements
- PDF/image/video resource upload and YouTube links
- Firestore and Storage security rules

Known items to complete before production
-----------------------------------------
- Add teacher-approved profile photo in public/teacher.jpg and wire it into page.
- Confirm class fee, schedule, and actual Facebook page URL before publishing.
- Configure email/password reset and first-login password change flow.
- Test permissions using separate teacher and student accounts.
- Review privacy, consent, retention, backup, billing limits and Firebase rules.
- Add proper rank calculation once the teacher confirms the official ranking method.
- Admin panel must only be used by the teacher; never share admin access.
