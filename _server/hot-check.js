// Checks how long programs stay on Hot, ours next to other ways of ranking.
// Run: node _server/hot-check.js   (reads the public Hot list; changes nothing)
"use strict";
const LIST = "https://party.digitsandkineto.com/scores/api/lab/list?sort=hot&page=";

// each gives a score from votes and age in hours
const WAYS = {
  "Code Lab now": (v, h) => v / Math.pow(h + 24, 1.5),
  "Code Lab, faster fall": (v, h) => v / Math.pow(h + 24, 1.8),
  // from CloverCode's public code (its hot_score function, January 2027)
  "CloverCode": (v, h) => (v + 1) / Math.pow(h + 2, 1.5),
  // Khan Academy publishes no formula. This is the Reddit-style one in an old gist by Pamela Fox;
  // the 12.5 hours is Reddit's number, a guess for KA
  "KA (guess)": (v, h) => Math.log10(Math.max(v, 1)) - h / 12.5,
};

// days until a program with that many votes drops under a new one (3 votes, 6 hours old)
function days(score, votes) {
  for (let h = 6; h <= 24 * 60; h++) if (score(votes, h) < score(3, 6)) return (h / 24).toFixed(1);
  return "60+";
}

async function programs() {
  const all = [];
  for (let page = 0; page < 20; page++) {
    const r = await (await fetch(LIST + page)).json();
    for (const p of r.programs) all.push({ votes: p.votes || 0, hours: (Date.now() - p.at) / 3600000 });
    if (!r.more) break;
  }
  return all;
}

const middle = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

(async () => {
  console.log("Days a program stays above a new one with 3 votes:");
  console.table(Object.fromEntries(Object.entries(WAYS).map(([name, score]) =>
    [name, { "10 votes": days(score, 10), "30 votes": days(score, 30), "60 votes": days(score, 60) }])));
  const all = await programs();
  console.log("The top 30 of " + all.length + " programs, ranked each way (age in days):");
  console.table(Object.fromEntries(Object.entries(WAYS).map(([name, score]) => {
    const ages = all.slice().sort((a, b) => score(b.votes, b.hours) - score(a.votes, a.hours)).slice(0, 30).map((p) => p.hours / 24);
    return [name, { "middle age": +middle(ages).toFixed(1), "oldest": +Math.max(...ages).toFixed(1), "over 3 days old": ages.filter((d) => d > 3).length }];
  })));
})().catch((e) => { console.error("Couldn't read the list:", e.message); process.exitCode = 1; });
