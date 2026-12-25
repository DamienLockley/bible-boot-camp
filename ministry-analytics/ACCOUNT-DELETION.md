# Ministry account deletion (GTKJ)

The English and Tagalog account dialogs have a permanent account-deletion
action. It is available only when Firebase confirms the authenticated
callable exists. The user must enter their current password, reauthenticate
with Firebase and explicitly press the permanent-deletion button. The password
is never sent to the deletion callable. The server uses only the verified
Firebase token's UID, checks its recent authentication time and rejects a
client-supplied target UID.

The server revokes refresh tokens, deletes the account's known
study_progress and study_access Firestore records, and deletes the Firebase
Authentication user. A retryable single-user Auth deletion event performs
an idempotent cleanup using a server marker. Failed Firestore writes do not
remove the Auth identity. If Auth deletion fails after the data was removed,
the same account can retry. The client stops progress sync while deleting
and clears its local synced-study content on confirmed success. The independent
app onboarding marker and unrelated native bookmarks/preferences remain local.

## Deploy

Use the existing Firebase admin/deployer account and the same
getting-to-know-jesus project as the analytics functions. Before deploying,
review actual Firestore rules to ensure the gtk_account_deletions collection
is not readable or writable by clients; the Admin SDK bypasses rules.
Confirm study_progress and study_access are the account-owned data collections
in the production project. The account flow removes these known records, not
independent contact correspondence or anonymous analytics; other personal-data
requests remain available through the privacy/support contact.

From the bible-boot-camp checkout on Windows after fetching the new commit:

```powershell
cd ministry-analytics
npm --prefix functions ci
firebase deploy --project getting-to-know-jesus --only functions:ministry-analytics:gtkDeleteAccount,functions:ministry-analytics:gtkAccountDeletionCleanup
```

Do not deploy unrelated rules or functions or use a force option. Verify both
named functions exist in Firebase Console and in the expected region. If a
new Google Cloud API or permission is required, review the error before
proceeding. The cleanup trigger is first-generation, which supports Auth
deletion events; the callable is second-generation like existing analytics.

## Verification

Run local isolated tests (no live accounts or data touched):

```sh
node --test ministry-analytics/functions/account-deletion.test.js tests/account-deletion-client.test.cjs
```

After deployment, sign up and verify a **disposable test account**, add a
test note/progress record, and use Get to Know Jesus > My account > Delete
account inside the actual iPhone app. Check that cancel and wrong password
leave the account intact, then confirm using the correct password. In
Firebase Console verify that the test Authentication record and both
account-owned Firestore records have gone and that any pending deletion
marker is cleared by the event trigger. Also test the Tagalog account
screen. Never test account deletion against a real user or administrator's
account. Do not claim App Store readiness until the live deletion flow is
verified. The previous internal TestFlight build cannot be used as a public
App Store submission; run the store-eligible workflow after the deletion
feature passes.
