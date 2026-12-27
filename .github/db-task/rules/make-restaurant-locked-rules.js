// Builds rules/lvr-rules-restaurant-locked.json from lvr-rules-owner.json (so the two never drift apart).
// STAGED, NOT DEPLOYED. This is the END STATE of the per-restaurant sign-in plan (docs/key-integration/RESTAURANT_SIGN_IN_PLAN.md,
// step 5): restaurants use their own sign-in (lvr_points/restaurant_auth/<uid> = <slug>) instead of a PIN that anyone can download.
//  - The open read on the whole lvr_points node is removed. Every child that apps read today gets its own read.
//  - receipts: listing only for the query shapes the apps already use (token, memberKey, postUrl, receiptNo, and slug for that restaurant);
//    one receipt by exact id stays readable; the owner reads all.
//  - receipt_photos: only by exact id (no listing). redemptions and fundings: listing only by the owner or that restaurant.
//  - restaurants (PINs, commission): only the owner, and that restaurant its own node.
//  - writes: only the restaurant (or owner) can flag a receipt for that restaurant, or mark a redemption used.
// Usage: node make-restaurant-locked-rules.js   (reads/writes next to this file; keeps the __OWNER_UID__ placeholder)
const fs = require('fs'), path = require('path');
const OWN = "(auth != null && auth.uid == '__OWNER_UID__')";
const RA = s => "(auth != null && root.child('lvr_points/restaurant_auth/'+auth.uid).val() == " + s + ")";
const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'lvr-rules-owner.json'), 'utf8'));
const lp = r.lvr_points;
lp['.read'] = OWN; // only the owner can read the whole node; each child below has its own read
// receipts
lp.receipts['.read'] = OWN +
  " || (query.orderByChild == 'token' && query.equalTo != null && query.equalTo.length >= 16)" +
  " || (query.orderByChild == 'memberKey' && query.equalTo != null && query.equalTo.length >= 12)" +
  " || (query.orderByChild == 'postUrl' && query.equalTo != null)" +
  " || (query.orderByChild == 'receiptNo' && query.equalTo != null)" +
  " || (query.orderByChild == 'slug' && query.equalTo != null && " + RA('query.equalTo') + ")";
lp.receipts.$id['.read'] = true;
lp.receipts.$id.restFlag['.write'] = "newData.exists() && data.parent().exists() && (" + RA("data.parent().child('slug').val()") + " || " + OWN + ")";
// photos: by exact id only
lp.receipt_photos.$id['.read'] = true;
// redemptions: listing by owner or that restaurant; a member reads their own by exact id; only the restaurant or owner can mark one used
lp.redemptions.$slug['.read'] = OWN + " || " + RA('$slug');
lp.redemptions.$slug.$id['.read'] = true;
const old = lp.redemptions.$slug.$id['.write'];
lp.redemptions.$slug.$id['.write'] = "(" + old + ") && (!newData.child('usedAt').exists() || data.child('usedAt').exists() || " + RA('$slug') + " || " + OWN + ")";
// fundings
lp.fundings.$slug['.read'] = OWN + " || " + RA('$slug');
// restaurants: the PINs and commission
lp.restaurants['.read'] = OWN;
lp.restaurants.$slug['.read'] = RA('$slug');
// everything else the apps read stays readable, as it was before (member-facing data and settings)
['catalog', 'directory', 'settings', 'bonuses', 'decay_by_member', 'decay_runs', 'pool', 'tag_claims', 'transactions', 'chest_log', 'round1', 'pool_drops', 'pool_drop_runs'].forEach(k => { if (lp[k]) lp[k]['.read'] = true; });
fs.writeFileSync(path.join(__dirname, 'lvr-rules-restaurant-locked.json'), JSON.stringify(r, null, 1));
console.log('wrote lvr-rules-restaurant-locked.json');
