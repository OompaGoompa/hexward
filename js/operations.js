/* The shift clock moves only after a completed handoff. A saved seed and client
   keep the active call stable across navigation, changes of plan and backup restores. */
window.Operations = (function () {
  'use strict';
  const offices = [
    { name: 'Home office', price: 0, cost: 0, slots: 2 },
    { name: 'Market loft', price: 320, cost: 18, slots: 6 },
    { name: 'Harbour tower', price: 950, cost: 48, slots: 12 }
  ];
  const districts = ['Waterfront', 'Heights', 'Foundry', 'Exchange'];
  const clients = district => HARBOUR.slice(district * 3, district * 3 + 3);
  const districtOf = client => Math.floor(HARBOUR.indexOf(client) / 3);
  const clientById = id => HARBOUR.find(c => c.id === id);
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  function clock(turn) {
    const day = Math.floor(turn / 2);
    return `Week ${1 + Math.floor(day / 7)} · ${days[day % 7]} · ${turn % 2 ? 'Night' : 'Day'}`;
  }

  // Every review can turn into an urgent, explained or inconclusive event.
  const evidence = {
    signin: ['The owner denies the session and the application confirms successful access.', 'The owner and the help desk confirm a supervised enrolment exercise.', 'The owner is unreachable and the app audit has not arrived.'],
    integrity: ['The current file differs from the signed release. A test booking shows the wrong price.', 'A signed hotfix matches the new file exactly. The monitor still references the previous release.', 'The release register is offline. Nobody has verified this change yet.'],
    recovery: ['The only alternative copy failed the rehearsal and production is unavailable.', 'The service owner has verified a fresh replacement. This older copy is documented as retired.', 'A restore test is scheduled. The recovery owner has not checked the other copies.'],
    access: ['HR confirms the owner left and the grade portal still accepts their session.', 'A signed extension covers this scope and the live directory is correct. The export is stale.', 'The sponsor has not replied and the HR sync is incomplete.'],
    sharing: ['The current public link opens restricted donor records. Publication was never authorized.', 'A new reviewed version has approval. The public link serves only that redacted copy.', 'The release sheet is incomplete and the public view has yet to be verified.'],
    inventory: ['Clinical IT confirms an unidentified device actively disrupting ward equipment.', 'A verified transfer ticket identifies the device and its new owner. The inventory sync is pending.', 'The device label is unreadable and the ward has not confirmed ownership.'],
    patch: ['The owner confirms an outstanding urgent fix on a critical system with active impact.', 'A new inventory export confirms the staged patch was installed and verified.', 'The vendor and inventory system disagree about the installed release.'],
    software: ['The release owner confirms prohibited software is running on a production build machine.', 'A fresh asset report shows the old package was removed and the replacement is approved.', 'The install record is older than the last rebuild. The current inventory is unavailable.'],
    logs: ['All delivery stopped during an open incident. Source logs are close to rolling over.', 'The relay was replaced under a signed change. All records have been reconciled.', 'The relay is back online but nobody has reconciled the missing interval.'],
    mail: ['The supplier denies the change. Finance says the transfer is still queued.', 'The directory callback and a separate approval are now on file. The alert used an earlier snapshot.', 'The supplier has not responded. Finance has paused the transfer.'],
    vendor: ['The supplier confirms a new delivery after contract termination. The export is still running.', 'The contract and assessment were renewed and approved. The register has now caught up.', 'Procurement and the service owner have different termination dates.'],
    privilege: ['An expired administrator grant is still active and has just been used.', 'The live directory shows a protected, approved grant. The report is from before the update.', 'The sign-in record is incomplete and the approval owner is unavailable.']
  };

  // Describe the specific branch of the policy that matched this record.
  function finding(client, row) {
    switch (client.id) {
      case 'signin': return row.reported ? 'The owner reported this sign-in. That alone triggers review.' :
        `This new device had ${row.denials} denied prompts in ten minutes, meeting the threshold of three.`;
      case 'integrity': return 'The observed file digest differs from the approved one. The change still needs an explanation.';
      case 'recovery': return row.tested ? `This tested copy is ${row.hours} hours old, beyond the 24-hour limit.` :
        'A successful restore has yet to be demonstrated, regardless of the age of the copy.';
      case 'access': return row.departed ? 'The owner left but the account is enabled.' : 'The approved end date passed but access is still enabled.';
      case 'sharing': return row.sensitive ? 'The public link points to material marked sensitive.' : 'The link is public without recorded approval.';
      case 'inventory': return row.listed ? 'This online device has no assigned owner.' : 'This online device has no matching inventory entry.';
      case 'patch': return `The fix is still pending after ${row.days} days. The limit here is ${row.critical ? 7 : 30} days.`;
      case 'software': return row.supported ? 'This installed package lacks approval.' : 'This installed package no longer receives vendor fixes.';
      case 'logs': return row.dropped ? `The source should be active but dropped ${row.dropped} event(s).` :
        `The source should be active but has been silent for ${row.minutes} minutes. The limit is 15.`;
      case 'mail': return row.callback ? 'The change has a callback but lacks a second approval.' : 'The change lacks an independent callback.';
      case 'vendor': return row.ended ? 'Data access remains after contract termination.' :
        `The vendor still has data access ${row.days} days after review. The limit is 365.`;
      case 'privilege': return row.protected ? 'The administrator grant lacks current approval.' : 'The administrator grant lacks required sign-in protection.';
    }
  }

  const fresh = () => ({
    turn: 0, office: 0, contracts: [], standing: {}, call: null, ledger: [], theme: 'auto'
  });
  function normalize(saved, state) {
    const ops = fresh();
    if (!saved) return ops;
    const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
    ops.turn = count(saved.turn);
    if (Number.isInteger(saved.office) && offices[saved.office]) ops.office = saved.office;
    if (['auto', 'dusk', 'night'].includes(saved.theme)) ops.theme = saved.theme;
    const eligible = id => clientById(id) && Harbour.trust(state, clientById(id)) > 0;
    if (Array.isArray(saved.contracts)) {
      ops.contracts = [...new Set(saved.contracts.filter(eligible))].slice(0, offices[ops.office].slots);
    }
    for (const client of HARBOUR) {
      const level = saved.standing?.[client.id];
      if (Number.isInteger(level) && level >= 0 && level <= 4) ops.standing[client.id] = level;
    }
    const call = saved.call;
    if (call && eligible(call.id) && count(call.seed)) {
      ops.call = { id: call.id, seed: call.seed, investigated: call.investigated === true,
        mistake: call.mistake === true, analyst: call.analyst === true };
    }
    if (Array.isArray(saved.ledger)) {
      ops.ledger = saved.ledger.filter(row => clientById(row?.id) && Number.isSafeInteger(row.turn) && row.turn < ops.turn)
        .slice(0, 14).map(row => ({
          id: row.id, turn: count(row.turn), seed: count(row.seed), answer: [0, 1, 2].includes(row.answer) ? row.answer : null,
          income: count(row.income), expenses: count(row.expenses),
          fee: count(row.fee), correct: row.correct === true, accurate: row.accurate === true
        }));
    }
    return ops;
  }

  function fee(state, client) {
    const loyalty = state.ops.standing[client.id] ?? 2;
    return loyalty === 0 ? 0 : 5 + loyalty * 3 + Harbour.trust(state, client);
  }

  function forecast(state) {
    const ops = state.ops;
    const income = ops.contracts.reduce((sum, id) => sum + fee(state, clientById(id)), 0);
    const rent = offices[ops.office].cost, payroll = ops.call?.analyst ? 10 : 0;
    return { income, rent, payroll, expenses: rent + payroll };
  }

  function upgrade(game) {
    const ops = game.harbour.ops, next = offices[ops.office + 1];
    if (!next || game.credits < next.price) return false;
    game.credits -= next.price;
    ops.office++;
    return true;
  }

  function toggle(state, client) {
    const { contracts, office } = state.ops;
    const index = contracts.indexOf(client.id);
    if (index >= 0) contracts.splice(index, 1);
    else if (contracts.length < offices[office].slots && Harbour.trust(state, client)) contracts.push(client.id);
    else return false;
    return true;
  }

  function dispatch(state) {
    if (state.ops.call) return;
    const eligible = HARBOUR.filter(c => Harbour.trust(state, c));
    if (!eligible.length) return;
    const seed = 1 + Math.floor(Math.random() * 2147483646);
    const rng = new Eng.World(seed);
    const candidates = eligible.filter(c => c.id !== state.ops.ledger[0]?.id);
    const client = rng.pick(candidates.length ? candidates : eligible);
    state.ops.call = { id: client.id, seed, investigated: false, mistake: false, analyst: false };
  }

  function draw(call) {
    const client = clientById(call.id), rng = new Eng.World(call.seed + 97);
    const candidates = client.practice.concat(...client.shifts.map(s => s.records));
    const positive = candidates.filter(client.expected);
    const negative = candidates.filter(r => !client.expected(r));
    const records = rng.shuffle([rng.pick(positive), ...rng.sample(negative, 2)]).map((row, i) => {
      const next = { ...row, id: `PM-${rng.int(10, 99)}${i}` };
      for (const [name, value] of Object.entries(row)) {
        if (typeof value !== 'number') continue;
        const delta = rng.int(-3, 5);
        next[name] = Math.max(0, value + delta);
        if (client.expected(row) !== client.expected(next)) next[name] = value;
      }
      return next;
    });
    const decision = rng.int(0, 2);
    return { client, records, decision, clue: evidence[client.id][decision], order: rng.shuffle([0, 1, 2]) };
  }

  function investigate(state, seed, index) {
    const call = state.ops.call;
    if (!call || call.seed !== seed || call.investigated) return false;
    const { client, records } = draw(call);
    if (!records[index]) return false;
    if (client.expected(records[index])) call.investigated = true;
    else call.mistake = true;
    return true;
  }

  function settle(game, seed, answer) {
    const state = game.harbour, ops = state.ops, call = ops.call;
    if (!call?.investigated || seed !== call.seed || ![0, 1, 2].includes(answer)) return null;
    const { client, records, decision } = draw(call);
    const report = Harbour.check(client, state.deployed[client.id], records);
    const correct = answer === decision;
    const accurate = report.pass && !call.mistake;
    const amount = (correct ? 55 + Operator.bonus(game) : 12) + (accurate ? 15 : 0) + (ops.turn % 2 ? 10 : 0);
    const { income, expenses } = forecast(state);
    const row = { turn: ops.turn, id: client.id, seed, answer, fee: amount, income, expenses, correct, accurate };
    const before = ops.standing[client.id] ?? 2;
    ops.standing[client.id] = Math.min(4, Math.max(0, before + (correct ? 1 : -1)));
    game.credits += amount + income - expenses;
    const moved = game.credits < 0;
    if (moved) {
      // A failed lease returns the player to the starter desk. Record the actual amount paid.
      row.expenses += game.credits;
      game.credits = 0;
      ops.office = 0;
      ops.contracts = ops.contracts.slice(0, 2);
    }
    ops.ledger.unshift(row);
    ops.ledger.length = Math.min(14, ops.ledger.length);
    ops.turn++;
    ops.call = null;
    dispatch(state);
    return { row, moved, before, after: ops.standing[client.id] };
  }

  return { offices, districts, clients, districtOf, clientById, clock, fresh, normalize, fee, forecast, upgrade, toggle,
    dispatch, draw, finding, investigate, settle };
})();
