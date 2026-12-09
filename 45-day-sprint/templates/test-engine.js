/* ===========================================================================
 * SAA-C03 Interactive Test Engine  —  45-day-sprint/templates/test-engine.js
 * ---------------------------------------------------------------------------
 * Shared engine for every test in 45-day-sprint/. Do NOT edit per test.
 *
 * A test page supplies two globals before loading this file:
 *
 *   window.TEST_CONFIG = {
 *     title:       "Day 01 — Fundamentals + IAM",   // shown in the header
 *     subtitle:    "10 questions · 15 minutes",     // optional
 *     timeLimit:   15 * 60,                         // seconds; 0 = untimed
 *     passMark:    72,                              // percent
 *     storageKey:  "saa-day-01"                     // unique per test
 *   };
 *
 *   window.QUESTIONS = [ {                          // same schema as
 *     id: "01-1",                                   // simulator/questions.js
 *     q: "Scenario text...",
 *     options: { A: "...", B: "...", C: "...", D: "..." },
 *     answer: ["B"],                   // 2+ entries => renders as Select TWO
 *     explanation: "Bullet lines separated by \n",
 *     domain: "D1 Secure"              // optional, drives the breakdown table
 *   } ];
 *
 * Answers stay hidden until the test is submitted (study-first by design).
 * Progress is autosaved to localStorage, so a reload resumes where you left.
 * =========================================================================== */
(function () {
  'use strict';

  var CFG = Object.assign(
    { title: 'Practice Test', subtitle: '', timeLimit: 0, passMark: 72, storageKey: 'saa-test' },
    window.TEST_CONFIG || {}
  );
  var ALL = window.QUESTIONS || [];

  // ---- state ---------------------------------------------------------------
  var S = {
    pool: ALL.slice(),   // the question set currently being taken
    i: 0,                // current index into pool
    picks: {},           // id -> array of selected letters
    flags: {},           // id -> true
    submitted: false,
    remaining: CFG.timeLimit,
    started: false
  };
  var timerHandle = null;

  var $ = function (sel) { return document.querySelector(sel); };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // ---- persistence ---------------------------------------------------------
  function save() {
    try {
      localStorage.setItem(CFG.storageKey, JSON.stringify({
        ids: S.pool.map(function (q) { return q.id; }),
        i: S.i, picks: S.picks, flags: S.flags,
        submitted: S.submitted, remaining: S.remaining
      }));
    } catch (e) { /* private mode — run without resume */ }
  }
  function restore() {
    var raw;
    try { raw = localStorage.getItem(CFG.storageKey); } catch (e) { return false; }
    if (!raw) return false;
    try {
      var d = JSON.parse(raw);
      if (!d || !d.ids) return false;
      var byId = {};
      ALL.forEach(function (q) { byId[q.id] = q; });
      var pool = d.ids.map(function (id) { return byId[id]; }).filter(Boolean);
      if (!pool.length) return false;
      S.pool = pool;
      S.i = Math.min(d.i || 0, pool.length - 1);
      S.picks = d.picks || {};
      S.flags = d.flags || {};
      S.submitted = !!d.submitted;
      S.remaining = typeof d.remaining === 'number' ? d.remaining : CFG.timeLimit;
      return true;
    } catch (e) { return false; }
  }
  function clearSaved() {
    try { localStorage.removeItem(CFG.storageKey); } catch (e) {}
  }

  // ---- helpers -------------------------------------------------------------
  function isMulti(q) { return (q.answer || []).length > 1; }
  function picked(q) { return S.picks[q.id] || []; }
  function answered(q) { return picked(q).length > 0; }
  function correct(q) {
    var a = (q.answer || []).slice().sort().join('');
    var p = picked(q).slice().sort().join('');
    return a === p && a !== '';
  }
  function answeredCount() {
    return S.pool.filter(answered).length;
  }
  function score() {
    var right = S.pool.filter(correct).length;
    return { right: right, total: S.pool.length, pct: S.pool.length ? Math.round(right * 100 / S.pool.length) : 0 };
  }
  function mmss(sec) {
    sec = Math.max(0, sec | 0);
    return String((sec / 60) | 0).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }

  // ---- timer ---------------------------------------------------------------
  function startTimer() {
    if (!CFG.timeLimit || S.submitted || timerHandle) return;
    timerHandle = setInterval(function () {
      S.remaining--;
      paintTimer();
      if (S.remaining % 5 === 0) save();
      if (S.remaining <= 0) { stopTimer(); submit(true); }
    }, 1000);
  }
  function stopTimer() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  }
  function paintTimer() {
    var t = $('#timer');
    if (!t) return;
    if (!CFG.timeLimit) { t.textContent = 'untimed'; return; }
    t.textContent = S.submitted ? 'finished' : mmss(S.remaining);
    t.classList.toggle('warn', !S.submitted && S.remaining <= 120);
  }

  // ---- rendering: question view -------------------------------------------
  function renderQuestion() {
    var q = S.pool[S.i];
    var host = $('#stage');
    host.innerHTML = '';

    var meta = el('div', 'qmeta');
    meta.appendChild(el('span', 'qnum', 'Question ' + (S.i + 1) + ' of ' + S.pool.length));
    if (q.domain) meta.appendChild(el('span', 'tag', q.domain));
    if (isMulti(q)) meta.appendChild(el('span', 'tag multi', 'Select TWO'));
    host.appendChild(meta);

    host.appendChild(el('p', 'qtext', q.q));

    var list = el('div', 'opts');
    Object.keys(q.options).forEach(function (letter) {
      var chosen = picked(q).indexOf(letter) !== -1;
      var row = el('label', 'opt' + (chosen ? ' on' : ''));
      var input = document.createElement('input');
      input.type = isMulti(q) ? 'checkbox' : 'radio';
      input.name = 'q-' + q.id;
      input.checked = chosen;
      input.addEventListener('change', function () { choose(q, letter); });
      row.appendChild(input);
      row.appendChild(el('span', 'letter', letter));
      row.appendChild(el('span', 'otext', q.options[letter]));
      list.appendChild(row);
    });
    host.appendChild(list);

    var fbtn = $('#flagBtn');
    fbtn.classList.toggle('on', !!S.flags[q.id]);
    fbtn.textContent = S.flags[q.id] ? '⚑ Flagged' : '⚑ Flag for review';

    $('#prevBtn').disabled = S.i === 0;
    $('#nextBtn').disabled = S.i === S.pool.length - 1;
    paintProgress();
    paintPalette();
  }

  function choose(q, letter) {
    var cur = picked(q).slice();
    if (isMulti(q)) {
      var at = cur.indexOf(letter);
      if (at !== -1) cur.splice(at, 1);
      else {
        cur.push(letter);
        // keep only the newest N picks, where N = number of correct answers
        while (cur.length > q.answer.length) cur.shift();
      }
    } else {
      cur = [letter];
    }
    S.picks[q.id] = cur;
    save();
    renderQuestion();
    if (!isMulti(q) && S.i < S.pool.length - 1) setTimeout(function () { go(1); }, 140);
  }

  function paintProgress() {
    var n = answeredCount();
    $('#bar').style.width = (S.pool.length ? (n * 100 / S.pool.length) : 0) + '%';
    $('#count').textContent = n + '/' + S.pool.length + ' answered';
  }

  function paintPalette() {
    var p = $('#palette');
    p.innerHTML = '';
    S.pool.forEach(function (q, idx) {
      var b = el('button', 'pip', String(idx + 1));
      if (idx === S.i) b.classList.add('cur');
      if (answered(q)) b.classList.add('done');
      if (S.flags[q.id]) b.classList.add('flag');
      b.addEventListener('click', function () { S.i = idx; save(); renderQuestion(); });
      p.appendChild(b);
    });
  }

  function go(step) {
    var next = S.i + step;
    if (next < 0 || next >= S.pool.length) return;
    S.i = next; save(); renderQuestion();
  }

  // ---- submit & review ----------------------------------------------------
  function submit(auto) {
    var unanswered = S.pool.length - answeredCount();
    if (!auto && unanswered > 0 &&
        !confirm(unanswered + ' question(s) are unanswered. Submit anyway?')) return;
    S.submitted = true;
    stopTimer();
    save();
    renderReview(auto);
  }

  function renderReview(auto) {
    var sc = score();
    document.body.classList.add('reviewing');
    $('#toolbar').style.display = 'none';
    $('#sidebar').style.display = 'none';
    paintTimer();

    var host = $('#stage');
    host.innerHTML = '';

    var head = el('div', 'result ' + (sc.pct >= CFG.passMark ? 'pass' : 'fail'));
    head.appendChild(el('div', 'bigscore', sc.pct + '%'));
    head.appendChild(el('div', 'sub', sc.right + ' of ' + sc.total + ' correct · pass mark ' +
      CFG.passMark + '%' + (auto ? ' · time expired' : '')));
    head.appendChild(el('div', 'verdict', sc.pct >= CFG.passMark ? 'PASS' : 'BELOW PASS MARK'));
    host.appendChild(head);

    // domain breakdown
    var byDomain = {};
    S.pool.forEach(function (q) {
      var d = q.domain || 'Unclassified';
      byDomain[d] = byDomain[d] || { right: 0, total: 0 };
      byDomain[d].total++;
      if (correct(q)) byDomain[d].right++;
    });
    var keys = Object.keys(byDomain);
    if (keys.length > 1 || keys[0] !== 'Unclassified') {
      var tbl = el('table', 'breakdown');
      var hr = el('tr');
      ['Domain', 'Score', ''].forEach(function (h) { hr.appendChild(el('th', null, h)); });
      tbl.appendChild(hr);
      keys.sort().forEach(function (d) {
        var v = byDomain[d];
        var pct = Math.round(v.right * 100 / v.total);
        var tr = el('tr');
        tr.appendChild(el('td', null, d));
        tr.appendChild(el('td', null, v.right + '/' + v.total + '  (' + pct + '%)'));
        var cell = el('td', 'mini');
        var fill = el('div', 'minifill');
        fill.style.width = pct + '%';
        if (pct < CFG.passMark) fill.classList.add('low');
        cell.appendChild(fill);
        tr.appendChild(cell);
        tbl.appendChild(tr);
      });
      host.appendChild(tbl);
    }

    var wrong = S.pool.filter(function (q) { return !correct(q); });

    var actions = el('div', 'actions');
    if (wrong.length) {
      var rw = el('button', 'btn primary', 'Retry ' + wrong.length + ' missed');
      rw.addEventListener('click', function () { retake(wrong); });
      actions.appendChild(rw);
    }
    var ra = el('button', 'btn', 'Retake all ' + ALL.length);
    ra.addEventListener('click', function () { retake(ALL); });
    actions.appendChild(ra);
    host.appendChild(actions);

    host.appendChild(el('h2', 'revhead', 'Answer key & explanations'));

    S.pool.forEach(function (q, idx) {
      var ok = correct(q);
      var card = el('div', 'rev ' + (ok ? 'ok' : 'no'));
      var top = el('div', 'revtop');
      top.appendChild(el('span', 'badge', ok ? '✓ Correct' : '✗ Incorrect'));
      top.appendChild(el('span', 'qnum', 'Q' + (idx + 1)));
      if (q.domain) top.appendChild(el('span', 'tag', q.domain));
      card.appendChild(top);
      card.appendChild(el('p', 'qtext', q.q));

      Object.keys(q.options).forEach(function (letter) {
        var isAns = (q.answer || []).indexOf(letter) !== -1;
        var isPick = picked(q).indexOf(letter) !== -1;
        var cls = 'ropt' + (isAns ? ' ans' : '') + (isPick && !isAns ? ' bad' : '');
        var row = el('div', cls);
        row.appendChild(el('span', 'letter', letter));
        row.appendChild(el('span', 'otext', q.options[letter]));
        var note = isAns ? (isPick ? 'correct · your answer' : 'correct answer')
                         : (isPick ? 'your answer' : '');
        if (note) row.appendChild(el('span', 'note', note));
        card.appendChild(row);
      });

      if (!answered(q)) card.appendChild(el('div', 'note skipped', 'You skipped this question.'));

      var ex = el('div', 'expl');
      ex.appendChild(el('strong', null, 'Why: '));
      String(q.explanation || '').split('\n').forEach(function (line) {
        if (line.trim()) ex.appendChild(el('div', 'exline', line.trim()));
      });
      card.appendChild(ex);
      host.appendChild(card);
    });

    window.scrollTo(0, 0);
  }

  function retake(pool) {
    S.pool = pool.slice();
    S.i = 0;
    S.picks = {};
    S.flags = {};
    S.submitted = false;
    S.remaining = CFG.timeLimit;
    document.body.classList.remove('reviewing');
    $('#toolbar').style.display = '';
    $('#sidebar').style.display = '';
    save();
    renderQuestion();
    paintTimer();
    startTimer();
  }

  // ---- boot ---------------------------------------------------------------
  function boot() {
    $('#title').textContent = CFG.title;
    $('#subtitle').textContent = CFG.subtitle ||
      (ALL.length + ' questions' + (CFG.timeLimit ? ' · ' + Math.round(CFG.timeLimit / 60) + ' minutes' : ' · untimed'));

    if (!ALL.length) {
      $('#stage').appendChild(el('p', 'qtext', 'No questions loaded. Define window.QUESTIONS before test-engine.js.'));
      return;
    }

    var resumed = restore();

    $('#prevBtn').addEventListener('click', function () { go(-1); });
    $('#nextBtn').addEventListener('click', function () { go(1); });
    $('#submitBtn').addEventListener('click', function () { submit(false); });
    $('#flagBtn').addEventListener('click', function () {
      var q = S.pool[S.i];
      S.flags[q.id] = !S.flags[q.id];
      save(); renderQuestion();
    });
    $('#resetBtn').addEventListener('click', function () {
      if (confirm('Clear all answers and start over?')) { clearSaved(); retake(ALL); }
    });
    $('#themeBtn').addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
      try { localStorage.setItem('saa-theme', dark ? 'light' : 'dark'); } catch (e) {}
    });
    try {
      var th = localStorage.getItem('saa-theme');
      if (th) document.documentElement.setAttribute('data-theme', th);
    } catch (e) {}

    document.addEventListener('keydown', function (e) {
      if (S.submitted || e.metaKey || e.ctrlKey || e.altKey) return;
      var q = S.pool[S.i];
      var letters = Object.keys(q.options);
      if (/^[1-9]$/.test(e.key) && letters[+e.key - 1]) { choose(q, letters[+e.key - 1]); e.preventDefault(); return; }
      var up = e.key.toUpperCase();
      if (letters.indexOf(up) !== -1) { choose(q, up); e.preventDefault(); return; }
      if (e.key === 'ArrowRight' || e.key === 'Enter') { go(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
      if (up === 'F') { S.flags[q.id] = !S.flags[q.id]; save(); renderQuestion(); }
    });

    if (S.submitted) { renderReview(false); paintTimer(); return; }
    renderQuestion();
    paintTimer();
    startTimer();
    if (resumed && answeredCount() > 0) {
      var n = el('div', 'resumed', 'Resumed your previous attempt (' + answeredCount() +
        ' answered). Use Start over to reset.');
      $('#stage').insertBefore(n, $('#stage').firstChild);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
