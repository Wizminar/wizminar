/* WIZMINAR: the projects terminal. Add a project here and in the #work list in index.html. */
(() => {
  const term = document.querySelector('.term');
  if (!term) return;
  const screen = term.querySelector('.term__screen'), out = term.querySelector('.term__out');
  const form = term.querySelector('.term__line'), input = form.querySelector('input');

  const GH = 'https://github.com/Wizminar/';
  const PROJECTS = {
    pagevouch: { lang: 'Python', source: GH + 'pagevouch', about: "Ask a question about a US company's filings. PageVouch checks every figure in its answer against the source page, and if it can't back one up, it says so." },
    upsolve: { lang: 'Python', source: GH + 'upsolve', about: "A Codeforces practice coach. It picks problems you have a 50-70% chance of solving. A team project, invited to IITK's CSE Research Day." },
    permute: { lang: 'JavaScript', live: 'https://permute.mohitupawar.com/', source: GH + 'permute', about: 'Converts files from one format to another in your browser. Nothing gets uploaded.' },
    sentinel: { lang: 'TypeScript', live: 'https://sentinel.mohitupawar.com/', source: GH + 'Sentinel', about: "Checks a site's HTTP security headers and explains the risk of each missing one in plain English." },
    cipher: { lang: 'JavaScript', live: 'https://cipher.mohitupawar.com', source: GH + 'Cipher', about: 'Measures password strength in bits of entropy and checks breach lists, without the password leaving the page.' },
    'cybersec-pilot': { lang: 'Notes', source: GH + 'cybersec-pilot', about: 'My notes from learning security, written in public as I go.' },
    hunarhub: { lang: 'Hackathon', live: 'https://hunarhub1.netlify.app', about: "A marketplace for small freelance jobs in India, with UPI payments held in escrow. My team, The Matrix, built the MVP in an hour at Product Hunt '26, IITK." }
  };
  const names = Object.keys(PROJECTS);

  /* ---------- printing ---------- */
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const print = (...parts) => {               // strings, or nodes such as cmd('ls')
    const p = el('p'); p.append(...parts); out.append(p); return p;
  };
  const cmd = (line, label) => { const b = el('button', 'term__cmd', label || line); b.type = 'button'; b.dataset.run = line; return b; };
  const open = url => { const a = el('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click(); };
  const jump = sel => document.querySelector(sel).scrollIntoView();

  const find = word => {
    const w = (word || '').toLowerCase().replace(/[^a-z]/g, '');
    return w && names.find(n => n.replace('-', '') === w) || (w.length > 2 && names.find(n => n.replace('-', '').startsWith(w)));
  };
  const need = (word, verb) => {
    const n = find(word);
    if (!n) print(word ? `no project called ${word}. try ` : `${verb} what? try `, cmd('ls'));
    return n;
  };

  /* ---------- commands ---------- */
  const COMMANDS = {
    help() {
      [['ls', 'list my projects'], ['info permute', 'what a project does'], ['launch permute', 'open it in a new tab'], ['source permute', 'read the code'],
       ['cipher hunter2', 'check how strong a made-up password is'], ['about', 'who I am'], ['lore', 'where the name comes from'], ['socials', 'where to find me'],
       ['journal', 'mohitupawar.com'], ['email', 'write to me'], ['clear', 'wipe the screen']]
        .forEach(([c, d]) => { const r = el('p', 'term__row'); r.append(cmd(c), el('span', '', d)); out.append(r); });
      print('Tab completes, the up arrow brings back your last command.');
    },
    ls(args) {
      if (args[0] && /^-\w*a/.test(args[0])) print(cmd('cat .flag', '.flag'));
      names.forEach(n => { const r = el('p', 'term__row'); r.append(cmd(`info ${n}`, n), el('span', '', PROJECTS[n].lang)); out.append(r); });
    },
    info(args) {
      const n = need(args.join(''), 'info'); if (!n) return;
      const p = PROJECTS[n];
      print(el('b', 'term__title', n));
      print(p.about);
      const links = print(); links.className = 'term__links';
      if (p.live) links.append(cmd(`launch ${n}`));
      if (p.source) links.append(cmd(`source ${n}`));
    },
    launch(args) {
      const n = need(args.join(''), 'launch'); if (!n) return;
      const p = PROJECTS[n];
      print(p.live ? `launching ${n} in a new tab` : `${n} has no live site, so opening the code instead`);
      open(p.live || p.source);
    },
    source(args) {
      const n = need(args.join(''), 'source'); if (!n) return;
      if (!PROJECTS[n].source) { print(`${n} has no public code. try `, cmd(`launch ${n}`)); return; }
      print(`opening the code for ${n}`); open(PROJECTS[n].source);
    },
    cipher(args, raw) {
      if (!raw) { COMMANDS.info(['cipher']); return; }
      const pool = (/[a-z]/.test(raw) && 26) + (/[A-Z]/.test(raw) && 26) + (/\d/.test(raw) && 10) + (/[^a-zA-Z0-9]/.test(raw) && 33);
      const bits = Math.round([...raw].length * Math.log2(pool || 1)), bars = Math.min(24, Math.round(bits / 5));
      print(el('span', 'term__meter', '█'.repeat(bars)), el('span', 'term__meter is-empty', '░'.repeat(24 - bars)), ` ${bits} bits at most`);
      print(bits < 40 ? 'weak. a longer one would fix it.' : bits < 70 ? 'okay. longer is better.' : 'strong, as long as it is random.');
      print('worked out on this page and sent nowhere. for breach checks, ', cmd('launch cipher'));
    },
    cat(args) {
      if (args[0] === '.flag') { print('anZte2VybnFfZ3VyX2ZiaGVwcn0='); print('two steps from readable. when you have it: flag wiz{...}'); return; }
      const n = find(args.join('')); if (n) COMMANDS.info([n]); else print(args[0] ? `cat: ${args[0]}: no such file` : 'cat what?');
    },
    async flag(args, raw) {
      if (!raw) { print('flag what? the file is somewhere in here.'); return; }
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw.trim()));
      const hex = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
      if (hex === 'b922bc7eb0ca70344c58caf005bd9cca17ec7561778fc2570ea2b8e023e5e0bd') { print(el('b', 'term__title', 'correct.')); print('you read things properly. tell me how you got it: ', cmd('email')); }
      else print('not it. keep going.');
    },
    about() { print('scrolling to about'); jump('#about'); },
    lore() { print('scrolling to the lore'); jump('#lore'); },
    socials() { print('scrolling to socials'); jump('#channel'); },
    journal() { print('opening mohitupawar.com'); open('https://mohitupawar.com'); },
    email() { const a = el('a', '', 'wizminar144@gmail.com'); a.href = 'mailto:wizminar144@gmail.com'; print(a); },
    clear() { out.replaceChildren(); },
    history() { past.forEach((l, i) => print(`${i + 1}  ${l}`)); },
    echo(args, raw) { print(raw); },
    pwd() { print('/home/wiz/projects'); },
    whoami() { print("a visitor. a curious one, if you're typing this."); },
    sudo() { print('nice try. this gets logged.'); },
    coffee() { print('Wiz drinks from the bottle. ask him, he is at the top of the page.'); },
    rm() { print('I need those.'); },
    vim() { print('you would never get out.'); },
    exit() { print("no exit. there's a street at the bottom of the page, though: ", cmd('walk')); },
    walk() { print('walking home'); jump('.walk'); }
  };
  const ALIAS = { open: 'launch', run: 'launch', start: 'launch', show: 'info', code: 'source', dir: 'ls', list: 'ls', projects: 'ls', cls: 'clear', contact: 'email', man: 'help', '?': 'help' };

  /* ---------- running a line ---------- */
  const past = []; let at = 0;
  async function run(line) {
    line = line.trim();
    const echo = el('p', 'term__echo'); echo.append(el('b', '', '> '), line); out.append(echo);
    if (line) {
      past.push(line); at = past.length;
      let [name, ...args] = line.split(/\s+/);
      const raw = line.slice(name.length).trim();
      name = name.toLowerCase();
      if (!Object.hasOwn(COMMANDS, name) && !Object.hasOwn(ALIAS, name)) {
        // "launchpermute" works the same as "launch permute", and a bare project name shows its info
        const verb = ['launch', 'open', 'info', 'source', 'run'].find(v => name.startsWith(v) && find(name.slice(v.length)));
        if (verb) { args = [name.slice(verb.length)]; name = verb; }
        else if (names.includes(name)) { args = [name]; name = 'info'; }
      }
      name = Object.hasOwn(ALIAS, name) ? ALIAS[name] : name;
      if (Object.hasOwn(COMMANDS, name)) await COMMANDS[name](args, raw);
      else print(`${name}: command not found. try `, cmd('help'));
    }
    screen.scrollTop = topOf(echo);
  }
  // keep the command you just ran in view, even when its output is long
  const topOf = echo => Math.min(screen.scrollHeight, echo.offsetTop - 12);

  form.addEventListener('submit', e => { e.preventDefault(); const l = input.value; input.value = ''; run(l); });
  term.addEventListener('click', e => {
    const b = e.target.closest('[data-run]');
    if (b) { run(b.dataset.run); return; }     // no focus, so phones don't pop the keyboard
    if (!e.target.closest('a, input') && !String(getSelection())) input.focus({ preventScroll: true });
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[at] || '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
      const parts = input.value.split(/\s+/), word = parts.pop().toLowerCase();
      const pool = parts.length ? names : [...Object.keys(COMMANDS), ...names];
      const hits = word ? [...new Set(pool.filter(n => n.startsWith(word) && n !== word))] : [];
      if (!hits.length) return;                // nothing to complete: Tab moves on as usual
      e.preventDefault();
      if (hits.length === 1) input.value = [...parts, hits[0]].join(' ') + (parts.length ? '' : ' ');
      else { print(hits.join('  ')); screen.scrollTop = screen.scrollHeight; }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) { e.preventDefault(); COMMANDS.clear(); }
  });
  term.classList.add('is-live');
})();
