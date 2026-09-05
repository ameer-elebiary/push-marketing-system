// src/db/media.ts
var MEDIA_DELETE_BATCH = 1e3;
var MEDIA_LIST_PAGE = 1e3;
var MEDIA_SWEEP_MAX_OBJECTS = 1e4;
function accountMediaPrefix(accountId) {
  return accountId + "/";
}
__name(accountMediaPrefix, "accountMediaPrefix");
function ownsMediaKey(accountId, key) {
  if (!accountId || !key) return false;
  return key.startsWith(accountMediaPrefix(accountId)) || key === `wl/${accountId}.png`;
}
__name(ownsMediaKey, "ownsMediaKey");
async function sweepAccountMedia(bucket, accountId, opts = {}) {
  if (!accountId) throw new Error("sweepAccountMedia: accountId required");
  const pageSize = opts.pageSize ?? MEDIA_LIST_PAGE;
  const batchSize = opts.batchSize ?? MEDIA_DELETE_BATCH;
  const maxObjects = opts.maxObjects ?? MEDIA_SWEEP_MAX_OBJECTS;
  const prefix = accountMediaPrefix(accountId);
  let deleted = 0;
  let cursor;
  for (; ; ) {
    const page = await bucket.list({ prefix, cursor, limit: pageSize });
    for (let i = 0; i < page.objects.length; i += batchSize) {
      const slice = page.objects.slice(i, i + batchSize).map((o) => o.key);
      await bucket.delete(slice);
      deleted += slice.length;
    }
    if (!page.truncated) return { deleted, complete: true };
    cursor = page.cursor;
    if (deleted >= maxObjects) return { deleted, complete: false };
  }
}
__name(sweepAccountMedia, "sweepAccountMedia");
async function deleteMediaKeys(bucket, accountId, keys, batchSize = MEDIA_DELETE_BATCH) {
  const owned = [...new Set(keys.filter((k) => ownsMediaKey(accountId, k)))];
  for (let i = 0; i < owned.length; i += batchSize) {
    await bucket.delete(owned.slice(i, i + batchSize));
  }
  return owned.length;
}
__name(deleteMediaKeys, "deleteMediaKeys");
