import { test } from "node:test";
import assert from "node:assert/strict";
import { candidates, message, alreadyPosted, MAX_AGE_DAYS } from "../scripts/facebook/lib.mjs";

const ORIGIN = "https://hpgt.com";
const now = new Date("2026-12-16T12:00:00Z");
const daysAgo = (n) => new Date(now.getTime() - n * 864e5).toISOString();
const post = (o = {}) => ({ url: "https://hpgt.com/julebord/", title: "Julebord", lead: "Velkommen!", date: daysAgo(1), ...o });

test("tar med nye innlegg på hpgt.com, eldste først", () => {
  const list = [post({ url: "https://hpgt.com/b/", date: daysAgo(1) }), post({ url: "https://hpgt.com/a/", date: daysAgo(3) })];
  assert.deepEqual(candidates(list, ORIGIN, now).map((p) => p.url), ["https://hpgt.com/a/", "https://hpgt.com/b/"]);
});

test("hopper over gamle innlegg", () => {
  assert.equal(candidates([post({ date: daysAgo(MAX_AGE_DAYS + 1) })], ORIGIN, now).length, 0);
  assert.equal(candidates([post({ date: daysAgo(MAX_AGE_DAYS - 1) })], ORIGIN, now).length, 1);
});

test("tar med innlegg datert fram i tid", () => {
  assert.equal(candidates([post({ date: "2027-01-10T18:00:00Z" })], ORIGIN, now).length, 1);
});

test("hopper over andre nettsteder, utkast og ugyldige oppføringer", () => {
  const list = [
    post({ url: "https://evil.example/julebord/" }),
    post({ url: "http://hpgt.com/julebord/" }),
    post({ url: "https://hpgt.com.evil.example/x/" }),
    post({ url: "https://hpgt.com/utkast/julebord/" }),
    post({ url: "ikke en adresse" }),
    post({ title: "  " }),
    post({ date: "ikke en dato" }),
    null,
  ];
  assert.equal(candidates(list, ORIGIN, now).length, 0);
});

test("avviser noe annet enn en liste", () => {
  assert.throws(() => candidates({}, ORIGIN, now));
});

test("teksten har tittel, ingress og adresse", () => {
  assert.equal(message(post()), "Julebord\n\nVelkommen!\n\nhttps://hpgt.com/julebord/");
  assert.equal(message(post({ lead: "" })), "Julebord\n\nhttps://hpgt.com/julebord/");
});

test("kjenner igjen innlegg som er lagt ut, men ikke en adresse som bare begynner likt", () => {
  const feed = [{ message: message(post()) }, {}, { message: "Se https://hpgt.com/julebord/bilder/" }];
  assert.equal(alreadyPosted(post(), feed), true);
  assert.equal(alreadyPosted(post({ url: "https://hpgt.com/jul/", title: "Jul" }), feed), false);
  assert.equal(alreadyPosted(post({ title: "Noe annet" }), [{ message: "https://hpgt.com/julebord/bilder/" }]), false);
});

test("kjenner igjen innlegg der Facebook har fjernet adressen fra teksten", () => {
  // Slik det faktisk skjedde: adressen var borte fra message, så innlegget ble lagt ut tre ganger.
  const feed = [{ message: "Julebord\n\nVelkommen!" }];
  assert.equal(alreadyPosted(post(), feed), true);
});

test("kjenner igjen innlegg på lenkekortet, også via l.facebook.com", () => {
  const annen = post({ title: "Ny tittel" });
  assert.equal(alreadyPosted(annen, [{ message: "Noe", attachments: { data: [{ url: "https://hpgt.com/julebord" }] } }]), true);
  const shim = "https://l.facebook.com/l.php?u=" + encodeURIComponent("https://hpgt.com/julebord/?fbclid=x") + "&h=abc";
  assert.equal(alreadyPosted(annen, [{ attachments: { data: [{ url: shim }] } }]), true);
  assert.equal(alreadyPosted(annen, [{ attachments: { data: [{ target: { url: "https://hpgt.com/julebord/" } }] } }]), true);
  assert.equal(alreadyPosted(annen, [{ attachments: { data: [{ url: "https://hpgt.com/annet/" }] } }]), false);
});
