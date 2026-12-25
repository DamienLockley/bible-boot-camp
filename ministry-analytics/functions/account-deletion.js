'use strict';

// Only account-owned documents written/read by the GTKJ account client.
// The pending marker contains no password or email and is removed on cleanup.
const MARKERS = 'gtk_account_deletions';
const COLLECTIONS = ['study_progress', 'study_access'];
class DeletionError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
function verifiedUID(request) {
  if (!request.auth?.uid || request.auth.token?.email_verified !== true)
    throw new DeletionError('unauthenticated', 'Sign in to your verified account.');
  return request.auth.uid;
}
function requireConfirmation(request, nowSeconds) {
  const uid = verifiedUID(request);
  if (request.data?.confirmation !== 'DELETE' || Object.hasOwn(request.data || {}, 'uid'))
    throw new DeletionError('invalid-argument', 'Confirm deletion of your own account.');
  const authTime = request.auth.token.auth_time;
  if (!Number.isFinite(authTime) || authTime > nowSeconds + 30 || nowSeconds - authTime > 300)
    throw new DeletionError('failed-precondition', 'Confirm your password again before deleting the account.');
  return uid;
}
async function eraseOwnedDocuments(db, uid, markerMode, timestamp) {
  const batch = db.batch();
  for (const collection of COLLECTIONS) batch.delete(db.collection(collection).doc(uid));
  const marker = db.collection(MARKERS).doc(uid);
  if (markerMode === 'create') batch.set(marker, { requestedAt: timestamp });
  if (markerMode === 'remove') batch.delete(marker);
  await batch.commit();
}
async function cleanupDeletedAccount(db, uid) {
  const marker = await db.collection(MARKERS).doc(uid).get();
  if (!marker.exists) return false;
  await eraseOwnedDocuments(db, uid, 'remove');
  return true;
}
async function deleteOwnAccount(request, { auth, db, serverTimestamp, now = () => Math.floor(Date.now()/1000) }) {
  const uid = verifiedUID(request);
  if (request.data?.action === 'status') return { available: true };
  requireConfirmation(request, now());
  const user = await auth.getUser(uid);
  if (user.uid !== uid || !user.emailVerified || user.disabled)
    throw new DeletionError('permission-denied', 'The verified account is unavailable.');
  // Invalidate refresh tokens from other sessions. This does not grant
  // the caller any privilege to select or delete another UID.
  await auth.revokeRefreshTokens(uid);
  // If the Firestore deletion cannot commit, do not delete the Auth identity.
  // If Auth deletion fails, the still-existing account can retry.
  await eraseOwnedDocuments(db, uid, 'create', serverTimestamp());
  try { await auth.deleteUser(uid); }
  catch (error) { if (error?.code !== 'auth/user-not-found') throw error; }
  // An authenticated Auth deletion trigger independently repeats cleanup
  // and removes the server marker, retrying transient failures. This immediate
  // pass is idempotent and handles writes overlapping the first batch.
  try { await eraseOwnedDocuments(db, uid, 'keep'); }
  catch (_) { return { deleted: true, cleanupPending: true }; }
  return { deleted: true, cleanupPending: false };
}
module.exports = { DeletionError, deleteOwnAccount, cleanupDeletedAccount };
