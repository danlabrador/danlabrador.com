// Run: node --experimental-strip-types scripts/test-access.ts
// Checks who counts as admin and viewer, and that sign-in callbacks can't
// redirect off-site. Exits 1 on any failure.
import { isAdminEmail, isTrainingViewerEmail } from "../src/lib/access.ts";
import { sameSitePath } from "../src/lib/safe-redirect.ts";

process.env.ADMIN_EMAIL_ALLOWLIST = "admin@x.com, Boss@X.com";
process.env.TRAINING_VIEWER_ALLOWLIST = "viewer@y.com,@paintos.com";
let bad = 0;
const check = (name: string, got: unknown, want: unknown) => {
  if (got !== want) { bad++; console.log("FAIL", name, "got", got, "want", want); }
};
for (const [e, admin, viewer] of [
  ["admin@x.com", true, true], ["BOSS@x.com", true, true], ["viewer@y.com", false, true],
  ["pm@paintos.com", false, true], ["pm@evilpaintos.com", false, false],
  ["paintos.com@evil.com", false, false], ["stranger@z.com", false, false], ["", false, false],
] as const) {
  check(`admin ${e}`, isAdminEmail(e), admin);
  check(`viewer ${e}`, isTrainingViewerEmail(e), viewer);
}
check("admin null", isAdminEmail(null), false);
check("viewer undefined", isTrainingViewerEmail(undefined), false);

const host = "danlabrador.com";
for (const [cb, want] of [
  ["/admin", "/admin"], ["/admin/posts?x=1#y", "/admin/posts?x=1#y"],
  ["/paintos/trainings/review-loop", "/paintos/trainings/review-loop"],
  ["https://danlabrador.com/admin/posts", "/admin/posts"],
  ["https://evil.com/admin", null], ["//evil.com", null], ["/\\\\evil.com", null],
  ["/.//evil.com", null], ["/..//evil.com", null], ["/a/..//evil.com", null], ["/%2e//evil.com", null],
  ["/./\\\\evil.com", null], ["/.\\\\/evil.com", null], ["javascript:alert(1)", null], ["", null],
] as const) check(`redirect ${cb}`, sameSitePath(cb, host), want);

console.log(bad ? `${bad} failed` : "all access checks passed");
process.exit(bad ? 1 : 0);
