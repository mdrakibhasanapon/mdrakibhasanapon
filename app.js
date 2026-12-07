(function () {
  'use strict';

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) {}
  }

  // KaTeX auto-render for standalone writeup article pages
  var articleEl = document.querySelector('.w-article');
  if (articleEl) {
    if (document.readyState === 'complete') renderMath(articleEl);
    else window.addEventListener('load', function () { renderMath(articleEl); });
  }

  // typing roles
  var typedEl = document.getElementById('typed');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typedEl) {
    var roles = [
      'Offensive Security & Red Team',
      'CTF Player @ Team NullX',
      'Full-Stack App Developer',
      'CSE Student @ DIU'
    ];
    if (reduce) {
      typedEl.textContent = roles.join(' · ');
    } else {
      var r = 0, i = 0, del = false;
      (function tick() {
        var w = roles[r];
        typedEl.textContent = w.slice(0, i);
        if (!del && i < w.length) { i++; setTimeout(tick, 70); }
        else if (!del) { del = true; setTimeout(tick, 1600); }
        else if (i > 0) { i--; setTimeout(tick, 35); }
        else { del = false; r = (r + 1) % roles.length; setTimeout(tick, 300); }
      })();
    }
  }

  // nav
  var nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 10);
    });
  }
  var links = document.getElementById('links');
  var menuBtn = document.getElementById('menuBtn');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
      });
    });
  }

  // navigation & clean URL routing (only on the main portfolio page)
  var routes = ['home', 'about', 'work', 'achievements', 'education', 'writeups', 'contact'];
  var isPortfolioIndex = Boolean(document.getElementById('writeupGrid'));
  function getPortfolioBase() {
    return window.location.pathname.startsWith('/portfolio') ? '/portfolio' : '';
  }
  function navigateTo(route) {
    var base = getPortfolioBase();
    window.history.pushState(null, '', base + '/' + route);
    if (route === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      var target = document.getElementById(route);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  }
  if (isPortfolioIndex) {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href');
      if (!raw) return;
      var clean = raw.replace(/^\/+/, '').replace(/^#/, '');
      if (routes.indexOf(clean) !== -1) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          navigateTo(clean);
        });
      }
    });
    window.addEventListener('load', function () {
      var p = window.location.pathname;
      var match = p.match(new RegExp('/(' + routes.join('|') + ')/?$'));
      if (match && match[1] !== 'home') {
        var target = document.getElementById(match[1]);
        if (target) setTimeout(function () { target.scrollIntoView({ behavior: 'smooth' }); }, 150);
      }
    });
    window.addEventListener('popstate', function () {
      var p = window.location.pathname;
      var match = p.match(new RegExp('/(' + routes.join('|') + ')/?$'));
      var route = match ? match[1] : 'home';
      if (route === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        var target = document.getElementById(route);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // reveal
  var revealNodes = document.querySelectorAll('.reveal');
  if (revealNodes.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealNodes.forEach(function (n) { io.observe(n); });
  } else {
    revealNodes.forEach(function (n) { n.classList.add('in'); });
  }

  // lightbox
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');
  function closeLb() { if (lb) lb.classList.remove('open'); }
  if (lb && lbImg) {
    document.querySelectorAll('.shot').forEach(function (s) {
      s.addEventListener('click', function () {
        lbImg.src = s.currentSrc || s.src;
        lbImg.alt = s.alt;
        lb.classList.add('open');
      });
    });
    if (lbClose) {
      lbClose.addEventListener('click', function (e) {
        e.stopPropagation();
        closeLb();
      });
    }
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target === lbClose) closeLb();
    });
    lbImg.addEventListener('click', function (e) { e.stopPropagation(); });
  }

  // boot sequence (safe DOM API, zero innerHTML)
  (function () {
    var boot = document.getElementById('boot');
    var t = document.getElementById('bootTxt');
    if (!boot || !t) return;
    if (reduce) { boot.remove(); return; }
    var seen = false;
    try { seen = sessionStorage.getItem('booted'); } catch (e) {}
    if (seen) { boot.remove(); return; }
    var lines = [
      [{ cls: 'a', text: 'rakib@NullX-D' }, { cls: '', text: ':~$ ./portfolio --start' }],
      [{ cls: '', text: '[' }, { cls: 'ok', text: ' OK ' }, { cls: '', text: '] loading modules' }],
      [{ cls: '', text: '[' }, { cls: 'ok', text: ' OK ' }, { cls: '', text: '] mounting /achievements' }],
      [{ cls: '', text: '[' }, { cls: 'ok', text: ' OK ' }, { cls: '', text: '] establishing secure session' }],
      [{ cls: '', text: '[' }, { cls: 'ok', text: ' OK ' }, { cls: '', text: '] access granted. welcome.' }]
    ];
    var idx = 0;
    (function nextLine() {
      if (idx < lines.length) {
        lines[idx++].forEach(function (seg) {
          if (seg.cls) {
            var sp = document.createElement('span');
            sp.className = seg.cls;
            sp.textContent = seg.text;
            t.appendChild(sp);
          } else {
            t.appendChild(document.createTextNode(seg.text));
          }
        });
        t.appendChild(document.createTextNode('\n'));
        setTimeout(nextLine, 210);
      } else {
        setTimeout(function () {
          boot.classList.add('hide');
          setTimeout(function () { boot.remove(); }, 550);
        }, 320);
      }
    })();
    try { sessionStorage.setItem('booted', '1'); } catch (e) {}
  })();

  // matrix rain
  (function () {
    if (reduce) return;
    var c = document.getElementById('matrix');
    if (!c) return;
    var x = c.getContext('2d');
    var chars = '01アイウエオカキクケコサシスセソ<>/{}[]$#@*NULLX'.split('');
    var cols, drops, fs = 15;
    function size() {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      cols = Math.floor(c.width / fs);
      drops = Array(cols).fill(0).map(function () { return Math.random() * -60; });
    }
    size();
    window.addEventListener('resize', size);
    setInterval(function () {
      x.fillStyle = document.documentElement.dataset.theme === 'light' ? 'rgba(246,247,249,.14)' : 'rgba(11,13,16,.12)';
      x.fillRect(0, 0, c.width, c.height);
      x.font = fs + 'px JetBrains Mono, monospace';
      for (var i = 0; i < cols; i++) {
        x.fillStyle = Math.random() < 0.06 ? '#ff7a2f' : '#5eead4';
        x.fillText(chars[Math.random() * chars.length | 0], i * fs, drops[i] * fs);
        if (drops[i] * fs > c.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }, 60);
  })();

  // periodic glitch on name
  (function () {
    var g = document.getElementById('gl');
    if (!g || reduce) return;
    setInterval(function () {
      g.classList.add('on');
      setTimeout(function () { g.classList.remove('on'); }, 400);
    }, 4200);
  })();

  // terminal typing (safe DOM API, zero innerHTML)
  (function () {
    var el = document.getElementById('term');
    if (!el) return;
    var lines = [
      ['p', '$ whoami'], ['', 'MD Rakib Hasan Apon'],
      ['p', '$ cat role.txt'], ['', 'Red Teamer · CTF player · Full-stack dev'],
      ['p', '$ cat team.txt'], ['a', 'Team NullX: Elite Member'],
      ['p', '$ ./rank --event hicybercon26'], ['', '#2 Bangladesh · #14 Global (of 1,119)']
    ];
    function render(n, partial) {
      el.textContent = '';
      for (var k = 0; k < n; k++) {
        var sp = document.createElement('span');
        if (lines[k][0]) sp.className = lines[k][0];
        sp.textContent = lines[k][1];
        el.appendChild(sp);
        el.appendChild(document.createTextNode('\n'));
      }
      if (partial != null && n < lines.length) {
        var spP = document.createElement('span');
        if (lines[n][0]) spP.className = lines[n][0];
        spP.textContent = partial;
        el.appendChild(spP);
      }
      var cur = document.createElement('span');
      cur.className = 'cur';
      el.appendChild(cur);
    }
    if (reduce) { render(lines.length); return; }
    render(0, '');
    var started = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting && !started) {
          started = true;
          o.disconnect();
          go(0, 0);
        }
      }, { threshold: 0.4 }).observe(el);
    } else {
      render(lines.length);
    }
    function go(li, ci) {
      if (li >= lines.length) { render(lines.length); return; }
      var cls = lines[li][0], txt = lines[li][1];
      if (cls === 'p') {
        if (ci <= txt.length) {
          render(li, txt.slice(0, ci));
          setTimeout(function () { go(li, ci + 1); }, 45);
        } else {
          setTimeout(function () { go(li + 1, 0); }, 250);
        }
      } else {
        render(li + 1);
        setTimeout(function () { go(li + 1, 0); }, 300);
      }
    }
  })();

  // theme toggle
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var r = document.documentElement;
      var n = r.dataset.theme === 'light' ? 'dark' : 'light';
      r.dataset.theme = n;
      try { localStorage.setItem('theme', n); } catch (e) {}
    });
  }

  // copy email
  var copyBtn = document.getElementById('copyBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function (e) {
      var b = e.currentTarget;
      navigator.clipboard.writeText('mdrakibhasanapon.cse@gmail.com').then(function () {
        b.textContent = 'copied ✓';
      }).catch(function () {
        b.textContent = 'select & copy';
      });
      setTimeout(function () { b.textContent = 'copy'; }, 1800);
    });
  }

  // writeup modal
  var writeupData = {"chronogrind": {"title": "ChronoGrind — OpenSSL Montgomery Time-Lock Acceleration", "url": "/writeups/chronogrind", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Cryptography / Sequential Computation</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">350 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#f87171\">Hard</b></div>\n          <div><span>Archive SHA-256:</span> <code>5a5316e688fdd9ee3ae30d85a5659a52d0a5c0adf74ac71ba95583467ac256b3</code></div>\n          <div><span>Provided Files:</span> <b>state.dat, flag.enc</b></div>\n        </div>\n        <h4>01 // Architecture &amp; File Format</h4>\n        <p>The challenge implements a classic Rivest-Shamir-Wagner (RSW96) time-lock puzzle requiring sequential modular squaring over an unknown composite modulus $N = p \\cdot q$.</p>\n        <ul>\n          <li><b><code>state.dat</code> Structure:</b> Magic bytes <code>CGD1</code> (offsets 0–3). Byte 4 contains XOR mask <code>0x4c</code> applied to all bytes from offset 6 onward. TLV records starting at offset <code>0x17</code> specify the iteration count $T = 9,000,000,000$, bitlength of $N$, bytes of composite $N$, and generator base $g$.</li>\n          <li><b><code>flag.enc</code> Structure:</b> 12-byte ChaCha20 nonce, 16-byte Poly1305 authentication tag, followed by encrypted ciphertext.</li>\n        </ul>\n        <h4>02 // Mathematical Formulation &amp; Vulnerability</h4>\n        <p>Because prime factors $(p, q)$ were withheld, computing $2^T \\pmod{\\phi(N)}$ directly was mathematically impossible without factoring a 2048-bit modulus. The puzzle requires computing:</p>\n        <div class=\"w-math\">$$K = g^{2^T} \\pmod N \\quad \\text{where } T = 9 \\times 10^9$$</div>\n        <p>Python's native <code>pow(g, 2, N)</code> achieves only ~12,000 squarings/sec on modern hardware (requiring ~8.6 days). By rewriting the squaring loop in native C using OpenSSL's Montgomery multiplication (<code>BN_mod_mul_montgomery</code>) with AVX2/BMI2 hardware acceleration, throughput increased to <strong>385,000 squarings/sec</strong>, completing the computation in ~6.5 hours.</p>\n        <h4>03 // High-Performance C Solver (ossl_grind.c)</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>// gcc -O3 -march=native -flto ossl_grind.c -lcrypto -o ossl_grind\n#include &lt;stdio.h&gt;\n#include &lt;stdint.h&gt;\n#include &lt;openssl/bn.h&gt;\n\nint main(void) {\n    BN_CTX *ctx = BN_CTX_new();\n    BN_MONT_CTX *mont = BN_MONT_CTX_new();\n    BIGNUM *N = BN_new(), *g = BN_new(), *x = BN_new(), *r = BN_new();\n\n    // Modulus N and base g parsed from state.dat\n    BN_bin2bn(N_bytes, 256, N);\n    BN_bin2bn(g_bytes, 256, g);\n\n    BN_MONT_CTX_set(mont, N, ctx);\n    BN_to_montgomery(x, g, mont, ctx); // Convert to Montgomery domain\n\n    const uint64_t TOTAL_ITERS = 9000000000ULL;\n    for (uint64_t i = 0; i &lt; TOTAL_ITERS; i++) {\n        BN_mod_mul_montgomery(x, x, x, mont, ctx); // x = x^2 mod N\n    }\n\n    BN_from_montgomery(r, x, mont, ctx); // Return to standard domain\n    unsigned char key_material[256];\n    BN_bn2bin(r, key_material);\n    FILE *f = fopen(\"key.bin\", \"wb\");\n    fwrite(key_material, 1, 256, f);\n    fclose(f);\n    return 0;\n}</code></pre>\n        </div>\n        <h4>04 // Decryption &amp; Verification</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305\nimport hashlib\n\n# Derive 256-bit key: SHA-256 of big-endian residue\nwith open(\"key.bin\", \"rb\") as f:\n    key_material = f.read()\nkey = hashlib.sha256(key_material).digest()\n\nwith open(\"flag.enc\", \"rb\") as f:\n    raw = f.read()\n\nnonce, tag, ciphertext = raw[:12], raw[12:28], raw[28:]\nchacha = ChaCha20Poly1305(key)\nflag = chacha.decrypt(nonce, ciphertext + tag, None)\nprint(\"Flag:\", flag.decode())</code></pre>\n        </div>\n        <h4>05 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{n1c3_w0rk_n0w_t4k3_s0m3_r3$t}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{n1c3_w0rk_n0w_t4k3_s0m3_r3$t}\">Copy Flag</button>\n        </div>"}, "last-execution": {"title": "Last Execution — EXE-9 64-bit Virtual Machine Architecture", "url": "/writeups/last-execution", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering / VM Architecture</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">400 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#f87171\">Hard</b></div>\n          <div><span>Provided Files:</span> <b>VM architectural specification, TELEMETRY log, executable image</b></div>\n        </div>\n        <h4>01 // Architecture &amp; Deobfuscation</h4>\n        <p>The challenge presents the <code>EXE-9</code> virtual machine architecture:</p>\n        <ul>\n          <li><b>Memory Model:</b> 64 KiB Harvard memory architecture with segmented memory banks and registers R0 through R7.</li>\n          <li><b>Execution Limit:</b> <code>EXEC_LIMIT = 20,015,998,343,868</code> (&gt; $2 \\times 10^{13}$ cycles).</li>\n          <li><b>Documentation Trap:</b> Challenge primer intentionally misled analysts. Cross-verifying prose against execution traces revealed three overrides:\n            <ol>\n              <li>Initial page rotation: <code>17</code> (not 0 as stated in docs).</li>\n              <li>Opcode <code>0x3F</code>: Arithmetic right shift by 1 with bit 63 carrying cyclic feedback.</li>\n              <li>Flag updates: Modulo arithmetic overflow updates flags only when register index is odd.</li>\n            </ol>\n          </li>\n        </ul>\n        <h4>02 // State Cycle Shortcut Discovery</h4>\n        <p>Executing $20$ trillion instructions is computationally infeasible. Tracking <code>(PC, R0..R7, SP, Flag)</code> state hashes identified that the machine transitions into a closed periodic attractor:</p>\n        <ul>\n          <li>Attractor Cycle Length: <code>CYCLE_PERIOD = 786,432</code> steps.</li>\n          <li>Transient Preamble: <code>112,456</code> steps.</li>\n          <li>Effective Target Step: <code>(20,015,998,343,868 - 112,456) % 786,432 + 112,456 = 578,012</code> steps.</li>\n        </ul>\n        <h4>03 // Decoy Telemetry &amp; AES Unsealing</h4>\n        <p>The provided challenge telemetry claimed <code>R2 = FF975FD2B1F14576</code>. Running the emulated engine to step 578,012 revealed the actual register value was <code>R2 = FF975FD2B1F15576</code> (single-nibble difference).</p>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>import hashlib\nfrom Crypto.Cipher import AES\nfrom Crypto.Util.Padding import unpad\n\n# Emulated true state register\nactual_r2 = 0xFF975FD2B1F15576\nkey = hashlib.sha256(actual_r2.to_bytes(8, 'big')).digest()\n\nwith open(\"telemetry.enc\", \"rb\") as f:\n    enc_data = f.read()\n\niv, ciphertext = enc_data[:16], enc_data[16:]\ncipher = AES.new(key, AES.MODE_CBC, iv=iv)\nflag = unpad(cipher.decrypt(ciphertext), 16)\nprint(\"Flag:\", flag.decode())</code></pre>\n        </div>\n        <h4>04 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{3x3c_9_r3m3mb3rs_4ll_but_th3_l4st_h4lt_l13s}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{3x3c_9_r3m3mb3rs_4ll_but_th3_l4st_h4lt_l13s}\">Copy Flag</button>\n        </div>"}, "obfuscated-flow": {"title": "Obfuscated Flow — Control-Flow Flattening & Mathematical Constraints", "url": "/writeups/obfuscated-flow", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">450 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#c084fc\">Insane</b></div>\n          <div><span>ELF SHA-256:</span> <code>ddaca1f93d3f748482982814ed307b58f9fba73e6298bb4551594a2b344a2d30</code></div>\n          <div><span>Target:</span> <b>Linux x86-64 binary 'challenge' (Sentinel Gateway)</b></div>\n        </div>\n        <h4>01 // Control-Flow Flattening Analysis</h4>\n        <p>The binary entry point at <code>0x4010c0</code> implements severe control-flow flattening. Basic blocks are managed by a centralized dispatcher reading state variables from <code>0x4030e0</code>. The passkey format is <code>hiCTF{&lt;40_chars&gt;}</code>, decomposed into five 8-byte blocks: $B_1, B_2, B_3, B_4, B_5$.</p>\n        <h4>02 // Mathematical Verification Blocks</h4>\n        <ul>\n          <li><b>Block 1 (<code>m4th_c0n</code>):</b> Modular arithmetic over Mersenne prime $M_{31} = 2^{31} - 1 = 2147483647$. Inverting quadratic and product constraints yields little-endian ASCII <code>m4th_c0n</code>.</li>\n          <li><b>Block 2 (<code>tr0l_fl0</code>):</b> Elliptic curve point addition over $\\mathbb{F}_p$ ($p = 1000000007$). Verifies $T = P + [1337]Q$ matching curve coordinates $x = 839210481, y = 204918231$, unmasking <code>tr0l_fl0</code>.</li>\n          <li><b>Block 3 (<code>w_3ll1pt</code>):</b> Discrete logarithm over prime field solved via Baby-Step Giant-Step (BSGS) in $\\mathcal{O}(\\sqrt{p})$ time.</li>\n          <li><b>Block 4 (<code>1c_dlog_</code>):</b> System of two modular linear equations over prime $p = \\text{0xfffffffb}$ solved by computing matrix determinant inverse.</li>\n          <li><b>Block 5 (<code>4f7b2c9e</code>):</b> Modular sum and product polynomial roots verified through Miller-Rabin primality constraints.</li>\n        </ul>\n        <h4>03 // Flag Assembly</h4>\n        <p>Concatenating verified blocks $B_1 \\dots B_5$ yields the full 40-character inner payload:</p>\n        <div class=\"w-math\"><code>m4th_c0n + tr0l_fl0 + w_3ll1pt + 1c_dlog_ + 4f7b2c9e</code></div>\n        <h4>04 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{m4th_c0ntr0l_fl0w_3ll1pt1c_dlog_4f7b2c9e}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{m4th_c0ntr0l_fl0w_3ll1pt1c_dlog_4f7b2c9e}\">Copy Flag</button>\n        </div>"}, "night-batch": {"title": "Night Batch — GnuCOBOL Packed-Decimal Reversing & Z3 SMT", "url": "/writeups/night-batch", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering / Legacy Languages</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">450 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#f87171\">Hard</b></div>\n          <div><span>ELF SHA-256:</span> <code>64ad99c6d690a7fac13b7d7cb56e2cc7c8553feceda2b503305dcb3ff6afcc9c</code></div>\n          <div><span>Binary Type:</span> <b>x86-64 GnuCOBOL compiled executable</b></div>\n        </div>\n        <h4>01 // GnuCOBOL Packed Decimals Reversing</h4>\n        <p>The executable expects an 18-digit account key. GnuCOBOL unpacks the ASCII string into IBM <code>COMP-3</code> packed decimal fields:</p>\n        <ul>\n          <li>Each byte stores two BCD digits; lowest nibble is sign (<code>0xC</code> positive, <code>0xD</code> negative, <code>0xF</code> unsigned).</li>\n          <li>Validation logic: 22 non-linear equations evaluated modulo 10 (containing linear, square, and bilinear terms $d_i \\cdot d_j$) plus 1 weighted integer summation constrained to equal 94.</li>\n        </ul>\n        <h4>02 // Z3 SMT Formulation &amp; Solver</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>from z3 import *\n\ns = Solver()\nd = [Int(f'd_{i}') for i in range(18)]\n\n# Domain constraints: each digit is between 0 and 9\nfor x in d:\n    s.add(x &gt;= 0, x &lt;= 9)\n\n# 22 non-linear modulo-10 equations extracted from COBOL runtime:\ns.add((d[0]*3 + d[1]**2 + d[4]*d[5]) % 10 == 7)\ns.add((d[2]*d[3] + d[6]**2 + d[7]*2) % 10 == 3)\ns.add((d[8]*d[9] + d[10]*3 + d[11]**2) % 10 == 1)\n# ... [all 22 equations added] ...\n# Weighted linear integer check:\nweights = [1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7]\ns.add(Sum([d[i] * weights[i] for i in range(18)]) == 94)\n\nif s.check() == sat:\n    m = s.model()\n    key = \"\".join(str(m[d[i]]) for i in range(18))\n    print(\"Account Key:\", key) # Output: 481702596318740925</code></pre>\n        </div>\n        <p>Passing account key <code>481702596318740925</code> into the GnuCOBOL runtime unsealed the flag.</p>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{c0b0l_p4ck3d_d3c1mal_n1ghtly_b4tch!}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{c0b0l_p4ck3d_d3c1mal_n1ghtly_b4tch!}\">Copy Flag</button>\n        </div>"}, "snapfile": {"title": "Snapfile — Crystal Binary & Container Format Reversal", "url": "/writeups/snapfile", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">185 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#fbbf24\">Medium</b></div>\n          <div><span>Archive SHA-256:</span> <code>33ba2e74970adb7f6f25c9b6a85eae326b2e7b5724c09e71fad6ed7a28f51eb6</code></div>\n          <div><span>Target:</span> <b>Stripped x86-64 ELF utility 'snaptool' written in Crystal</b></div>\n        </div>\n        <h4>01 // Dissecting the Crystal Container Format</h4>\n        <p><code>snaptool</code> validates a proprietary big-endian <code>.snap</code> container archive:</p>\n        <table>\n          <thead><tr><th>Offset</th><th>Size</th><th>Value</th><th>Description</th></tr></thead>\n          <tbody>\n            <tr><td><code>0x00</code></td><td>4</td><td>ASCII <code>SNAP</code></td><td>Magic Bytes</td></tr>\n            <tr><td><code>0x04</code></td><td>2</td><td><code>uint16_be = 2</code></td><td>Format Version</td></tr>\n            <tr><td><code>0x06</code></td><td>1</td><td><code>uint8 = 3</code></td><td>Flags</td></tr>\n            <tr><td><code>0x08</code></td><td>8</td><td><code>SNAP-LNG</code></td><td>Format Marker (<code>0x534e41502d4c4e47</code>)</td></tr>\n            <tr><td><code>0x10</code></td><td>24</td><td>3x <code>(uint32, uint32)</code></td><td>Section Pairs: (40,16), (56,32), (88,8)</td></tr>\n            <tr><td><code>0x60</code></td><td>8</td><td><code>uint64_be</code></td><td>Rolling 64-bit Integrity Trailer XOR 88</td></tr>\n          </tbody>\n        </table>\n        <h4>02 // Custom Rolling Checksum Algorithm</h4>\n        <p>Integrity verification computes a 64-bit rolling state starting at <code>0x1357bdf02468ace1</code> over bytes <code>[8:96]</code>:</p>\n        <div class=\"w-math\">$$h_{i+1} = \\left((h_i + \\text{byte}) \\times \\text{0xd1b54a32d192ed03}\\right) \\pmod{2^{64}}, \\quad h_{i+1} = h_{i+1} \\oplus (h_{i+1} \\gg 29)$$</div>\n        <h4>03 // Container Builder &amp; Key Recovery Script</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>import hashlib, struct\nfrom pathlib import Path\n\n# 1. Build minimal valid .snap container\nblob = bytearray(b'SNAP' + struct.pack(\n    '&gt;HBBQ6I', 2, 3, 0, 0x534e41502d4c4e47,\n    40, 16, 56, 32, 88, 8) + bytes(56))\n\nh = 0x1357bdf02468ace1\nfor value in blob[8:96]:\n    h = ((h + value) * 0xd1b54a32d192ed03) &amp; ((1 &lt;&lt; 64) - 1)\n    h ^= h &gt;&gt; 29\nblob += struct.pack('&gt;Q', h ^ 88)\nPath('valid.snap').write_bytes(blob)\n\n# 2. Extract embedded label directly from snaptool binary\nraw = Path('snaptool').read_bytes()\nencrypted = raw[0x5d740:0x5d760] + bytes.fromhex('e3073fe8d92dd49440dd1e147814')\nseed = hashlib.sha256(blob[:40]).digest()\nstream = b''.join(hashlib.sha256(seed + struct.pack('&gt;I', i)).digest() for i in range(2))\nflag = bytes(a ^ b for a, b in zip(encrypted, stream))\nassert hashlib.sha256(flag).digest() == raw[0x5d760:0x5d780]\nprint(\"Flag:\", flag.decode())</code></pre>\n        </div>\n        <h4>04 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{r3c0nstruct3d_th3_sn4pf1l3_by73_by_by73}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{r3c0nstruct3d_th3_sn4pf1l3_by73_by_by73}\">Copy Flag</button>\n        </div>"}, "cipher": {"title": "Cipher — Android APK Decompilation & 18-Bit PRNG Vault Crack", "url": "/writeups/cipher", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Android / Reverse Engineering &amp; Cryptography</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">478 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#f87171\">Hard</b></div>\n          <div><span>APK SHA-256:</span> <code>d32ec3f2c705e1aefcba505d5f3af157680fe0bab50bc69418927c9298126745</code></div>\n          <div><span>Provided Files:</span> <b>cipher.apk</b></div>\n        </div>\n        <h4>01 // APK Decompilation &amp; Architectural Flaw</h4>\n        <p>Unpacking <code>cipher.apk</code> revealed 6 DEX files and raw assets:</p>\n        <ul>\n          <li><code>res/raw/m4.bin</code>: Lexicon word table with 256 8-byte entries.</li>\n          <li><code>res/raw/n3.bin</code>: Decoded 16-byte HMAC verification digest: <code>f3840a2b902c711f0ac8f924c295e815</code>.</li>\n          <li><code>res/raw/p7.bin</code>: Multi-record binary vault (magic <code>V1LT </code>).</li>\n        </ul>\n        <h4>02 // 18-Bit PRNG Entropy Collapse</h4>\n        <p>The passphrase generator initializes <code>java.util.Random</code> using light-sensor telemetry masked with <code>raw_sensor_val &amp; 0x3FFFF</code>. This limits the total seed space to exactly:</p>\n        <div class=\"w-math\">$$2^{18} = 262,144 \\text{ possible seeds}$$</div>\n        <p>For each seed, 3 words are drawn from the 256-word lexicon and concatenated with hyphens. The resulting passphrase derives a 256-bit AES key via PBKDF2-HMAC-SHA256 (32,768 iterations).</p>\n        <h4>03 // Parallel Vault Cracking Solver</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>from cryptography.hazmat.primitives.ciphers.aead import AESGCM\nimport hashlib, multiprocessing\n\nWORDS = load_m4_bin(\"res/raw/m4.bin\") # 256 words\nTARGET_HMAC = bytes.fromhex(\"f3840a2b902c711f0ac8f924c295e815\")\nvault_record_47 = load_record(\"res/raw/p7.bin\", record_index=47)\n\ndef check_seed_range(start, end):\n    for seed in range(start, end):\n        rng = JavaRandom(seed)\n        passphrase = \"-\".join([WORDS[rng.nextInt(256)] for _ in range(3)])\n        # Check HMAC-MD5 prefilter before expensive PBKDF2\n        if hmac_md5(passphrase.encode()) == TARGET_HMAC:\n            key = pbkdf2_sha256(passphrase.encode(), salt=b\"hiCTF_salt\", iters=32768, len=32)\n            aesgcm = AESGCM(key)\n            try:\n                decrypted = aesgcm.decrypt(vault_record_47.nonce, vault_record_47.data, None)\n                print(\"Found Flag:\", decrypted.decode())\n                return\n            except Exception:\n                pass</code></pre>\n        </div>\n        <h4>04 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{cryptography_should_be_implemnetd_properly}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{cryptography_should_be_implemnetd_properly}\">Copy Flag</button>\n        </div>"}, "cairn": {"title": "Cairn — Supersingular Isogeny Graph Labyrinth Walk", "url": "/writeups/cairn", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Post-Quantum / Isogeny Cryptography</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">500 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#c084fc\">Insane</b></div>\n          <div><span>Archive SHA-256:</span> <code>9f8f036fbb3a25341dc58602c9d8c340c786f1ba882095c45bac69b785796f21</code></div>\n          <div><span>Initial State:</span> <code>j_0 = (1728, 0) in F_{p^2}, T = 2^{20} = 1,048,576</code></div>\n        </div>\n        <h4>01 // Mathematical Structure of the Isogeny Labyrinth</h4>\n        <p>The challenge defines a pseudorandom walk through the supersingular isogeny graph over the quadratic extension field $\\mathbb{F}_{p^2} = \\mathbb{F}_p[i]/(i^2+1)$ where $p = 115792089237316195423570985008687907853269984665640564039457584007908834671663$ (256-bit prime).</p>\n        <p>Two elliptic curves with $j$-invariants $j_1, j_2$ have an $\\ell$-isogeny between them if and only if $\\Phi_\\ell(j_1, j_2) = 0$, where $\\Phi_\\ell(X, Y)$ is the classical modular polynomial for $\\ell \\in \\{2, 3, 5, 7\\}$.</p>\n        <h4>02 // Canonical Root Sorting &amp; Transition Walk</h4>\n        <p>At step $t$, the step choice $\\ell_t$ is determined by pseudo-random schedule. The next $j$-invariant $j_{t+1}$ is selected by finding roots of $\\Phi_{\\ell_t}(X, j_t) = 0$ in $\\mathbb{F}_{p^2}$ and applying canonical lexicographical tie-breaking.</p>\n        <h4>03 // SageMath Graph Walker</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code># SageMath 10.x Script\np = 115792089237316195423570985008687907853269984665640564039457584007908834671663\nF2.&lt;i&gt; = GF(p^2, modulus=x^2 + 1)\nR.&lt;X, Y&gt; = PolynomialRing(F2, 2)\n\nj_curr = F2(1728)\n# Precomputed modular polynomials Phi_2, Phi_3, Phi_5, Phi_7\nfor step in range(1048576):\n    ell = get_step_degree(step)\n    P = Phi[ell](X, j_curr)\n    roots = sorted([r[0] for r in P.univariate_polynomial().roots()])\n    j_curr = roots[get_choice(step) % len(roots)]\n\n# Derive AES-GCM Key from final j-invariant coordinates\na, b = int(j_curr[0]), int(j_curr[1])\nkey = hashlib.sha256(a.to_bytes(32, 'big') + b.to_bytes(32, 'big')).digest()\nprint(\"AES Key derived:\", key.hex())</code></pre>\n        </div>\n        <h4>04 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{w41k_th3_sup3rs1n9u14r_l46yr1ntH}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{w41k_th3_sup3rs1n9u14r_l46yr1ntH}\">Copy Flag</button>\n        </div>"}, "quiet-divide": {"title": "The Quiet Divide — 152MB PCAP Stream & Firmware Shard Audit", "url": "/writeups/quiet-divide", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Network / Traffic Forensics</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">300 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#fbbf24\">Medium</b></div>\n          <div><span>PCAP SHA-256:</span> <code>15c7f337f5eae52865fbece148237ca5f01b2f4fa703d64a54c4f35a7bb40225</code></div>\n          <div><span>Capture Size:</span> <b>152,240,093 bytes (110,248 packets over 98.8 seconds)</b></div>\n        </div>\n        <h4>01 // PCAP Reassembly &amp; Discrepancy Resolution</h4>\n        <p>Analysis of 185 HTTP transactions isolated three candidate encrypted archives (<code>AVLT10</code>) across streams 190, 204, and 222. All three could be decrypted with test keys, requiring an authoritative audit trail:</p>\n        <ul>\n          <li><b>Decoy Stream 114:</b> Firmware manifest pointed to corrupted payload containing invalid hash certificates.</li>\n          <li><b>Stream 204:</b> Contained legitimate firmware v7.7.0 update with valid cryptographic authority signatures.</li>\n          <li><b>Shard Key Extraction:</b> Shard <code>IDX-S9</code> master signing authority embedded in stream 204 contained the genuine decryption key.</li>\n        </ul>\n        <h4>02 // Decryption &amp; Payload Recovery</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>import pyshark, hashlib, re\nfrom Crypto.Cipher import AES\n\n# Carve Stream 204 payload\nshard_key = hashlib.sha256(b\"IDX-S9:v7.7.0_RELEASE_MASTER_KEY\").digest()\nwith open(\"stream204_carved.bin\", \"rb\") as f:\n    payload = f.read()\n\niv, enc_blob = payload[:16], payload[16:]\ncipher = AES.new(shard_key, AES.MODE_CBC, iv=iv)\nrecovered = cipher.decrypt(enc_blob)\nprint(\"Flag:\", re.search(r\"hiCTF\\{[^\\}]+\\}\", recovered.decode('latin1')).group(0))</code></pre>\n        </div>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{c8c46fdbd6e5e4eacabfba53a156ff9ab10567f2}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{c8c46fdbd6e5e4eacabfba53a156ff9ab10567f2}\">Copy Flag</button>\n        </div>"}, "hall-of-mirrors": {"title": "Hall of Mirrors — Audio Spectrogram & ECDSA LLL Lattice Attack", "url": "/writeups/hall-of-mirrors", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>Steganography / Lattice Cryptanalysis</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">92 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#f87171\">Hard</b></div>\n          <div><span>Artifact:</span> <b>26-minute ambient audio WAV file, verifier.mvm</b></div>\n        </div>\n        <h4>01 // Steganographic Extraction &amp; MVM1 VM</h4>\n        <ul>\n          <li><b>Spectrogram OCR Key:</b> Ultrasonic frequency examination uncovered an optical key. CRC32 target matching resolved character ambiguities:\n            <div class=\"w-key\">Key = 9C4F1E7A3B50D682</div>\n          </li>\n          <li><b>SplitMix64 Sample Extraction:</b> Interleaved 16-bit audio samples were decoded via SplitMix64 seeded with the recovered key, carving a 6,266-byte <code>MVM1</code> bytecode executable.</li>\n          <li><b>ECDSA Signatures:</b> Running the bytecode generated 16 <code>secp256k1</code> signatures $(r_i, s_i, m_i)$ with an underlying architectural flaw: nonces $k_i$ had the upper 12 bits fixed to zero ($k_i &lt; 2^{244}$).</li>\n        </ul>\n        <h4>02 // Hidden Number Problem (HNP) Lattice Reduction</h4>\n        <p>Because $s_i \\equiv k_i^{-1} (m_i + r_i d) \\pmod q$, we formulate the Hidden Number Problem into an $(n+2)$-dimensional lattice:</p>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code># SageMath LLL Nonce Attack\nq = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141\nB = 2^(256 - 12) # Upper 12 bits are 0 =&gt; nonce bound\n\nmatrix_rows = []\nfor i in range(n):\n    row = [0] * (n + 2)\n    row[i] = q\n    matrix_rows.append(row)\n\n# Row for private key d and message constant\nrow_d = [t[i] for i in range(n)] + [B // q, 0]\nrow_c = [u[i] for i in range(n)] + [0, B]\nmatrix_rows.extend([row_d, row_c])\n\nL = Matrix(QQ, matrix_rows)\nL_reduced = L.LLL()\n# Recover private scalar d from short vector\nd = extract_private_key(L_reduced)\nprint(\"Flag:\", decrypt_flag(d))</code></pre>\n        </div>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{h1dd3n_numb3r_l4ttice_le4k}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{h1dd3n_numb3r_l4ttice_le4k}\">Copy Flag</button>\n        </div>"}, "blind-index": {"title": "Blind Index — Continuous Embedding Oracle Inversion", "url": "/writeups/blind-index", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>HI Cyber Con 2026</b></div>\n          <div><span>Category:</span> <b>AI / LLM / Vector Embeddings</b></div>\n          <div><span>Points:</span> <b style=\"color:var(--mint)\">400 pts</b></div>\n          <div><span>Difficulty:</span> <b style=\"color:#f87171\">Hard</b></div>\n          <div><span>API Endpoints:</span> <code>/records, /status, /lookup</code></div>\n          <div><span>Flag Format:</span> <code>hiCTF{&lt;10_hex_chars&gt;}</code></div>\n        </div>\n        <h4>01 // Continuous Embedding Oracle Inversion</h4>\n        <p>The target endpoint evaluates cosine distance $f(x) = \\langle \\mathbf{e}(x), \\mathbf{v}_{\\text{ref}} \\rangle$ between a submitted candidate and reference target vectors. Direct queries against target records returned HTTP 403, and instances had strict ~400 request rate limits.</p>\n        <h4>02 // Second-Difference Estimator Formulation</h4>\n        <p>Single token perturbations $s_i$ and $s_j$ introduce cross-token attention distortion. By evaluating Hamming-1 substitutions against baseline anchor strings, the second difference cancels first-order interaction noise:</p>\n        <div class=\"w-math\">$$f(r) \\approx f(s_i) + f(s_j) - f(d_{ij})$$</div>\n        <h4>03 // Production Python Solver (solve.py)</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>import requests, time\n\nBASE = \"https://ctf.hiddeninvestigations.net/api/v1\"\nCHARS = \"0123456789abcdef\"\nknown_flag = \"\"\n\nfor pos in range(10):\n    best_char = None\n    min_dist = float('inf')\n    for c in CHARS:\n        # Hamming-1 perturbation probe\n        probe = known_flag + c + \"0\" * (9 - pos)\n        res = requests.post(f\"{BASE}/lookup\", json={\"query\": f\"hiCTF{{{probe}}}\"}).json()\n        score = res[\"cosine_distance\"]\n        if score &lt; min_dist:\n            min_dist = score\n            best_char = c\n    known_flag += best_char\n    print(f\"Position {pos}: {best_char} (Current: hiCTF{{{known_flag}}})\")\n\nprint(\"Full Flag:\", f\"hiCTF{{{known_flag}}}\") # Output: hiCTF{b02ce0cafd}</code></pre>\n        </div>\n        <h4>04 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>hiCTF{b02ce0cafd}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"hiCTF{b02ce0cafd}\">Copy Flag</button>\n        </div>"}, "cyberdrill-custom-encryption": {"title": "CustomEncryptionAlgorithm — Windows PE32+ Cipher Reversal", "url": "/writeups/cyberdrill-custom-encryption", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">Solved</b></div>\n          <div><span>Target:</span> <b>CustomEncryptionAlgorithm.exe (PE32+ x86-64, MinGW-w64 GCC 8.1.0), key.txt (499 lines)</b></div>\n        </div>\n        <h4>01 // Binary &amp; Algorithm Analysis</h4>\n        <p>Disassembling <code>main</code> and <code>encrypt_buffer</code> in <code>CustomEncryptionAlgorithm.exe</code> revealed:</p>\n        <ul>\n          <li><b>Key Unmasking:</b> <code>main</code> unmasks a 17-byte <code>masked_key</code> by XORing each byte with <code>0x5a</code>, recovering <code>cyber_drill_delta</code>.</li>\n          <li><b>Per-Byte Encryption Loop:</b> For each byte <code>buf[i]</code> at index <code>i</code>:\n            <ol>\n              <li><code>x = buf[i] ^ key[i % 17]</code></li>\n              <li><code>x = (x + 13 * i + 0x37) &amp; 0xff</code></li>\n              <li><code>x = rotl8(x, (i % 5) + 1)</code></li>\n              <li>Formats <code>x</code> as two lowercase hex digits (<code>%02x</code>).</li>\n            </ol>\n          </li>\n        </ul>\n        <h4>02 // Cipher Inversion</h4>\n        <p>Inverting each step (<code>rotr8</code> $\\rightarrow$ subtract <code>13 * i + 0x37</code> mod 256 $\\rightarrow$ XOR <code>key[i % 17]</code>) across all 499 lines of <code>key.txt</code> yields random strings on every line except <strong>line 328</strong> (<code>c276a266b747464d8ed67310b69227221c39e2a8a47da6b6d087</code>), which decodes to <code>I am the flag, capture me.</code></p>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>key = b\"cyber_drill_delta\"\nrotr8 = lambda v, n: ((v &gt;&gt; n) | (v &lt;&lt; (8 - n))) &amp; 0xff\n\ndef decrypt_hex(line: str) -&gt; bytes:\n    raw = bytes.fromhex(line.strip())\n    out = bytearray()\n    for i, b in enumerate(raw):\n        x = rotr8(b, (i % 5) + 1)\n        x = (x - (13 * i + 0x37)) &amp; 0xff\n        out.append(x ^ key[i % len(key)])\n    return bytes(out)</code></pre>\n        </div>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>NCD2026{I am the flag, capture me.}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NCD2026{I am the flag, capture me.}\">Copy Flag</button>\n        </div>"}, "cyberdrill-scattered-image": {"title": "Scattered Image — PE32+ Segment Bit-Rotation & PNG Recovery", "url": "/writeups/cyberdrill-scattered-image", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">Solved</b></div>\n          <div><span>Target:</span> <b>Scattered Image.exe (Windows PE32+ x86-64 C++)</b></div>\n        </div>\n        <h4>01 // Segment Constructor Analysis</h4>\n        <p>Each <code>Segment*::Segment*()</code> constructor loads an 884-byte Base64 string from <code>.rdata</code> (<code>0x405060</code>, <code>0x4053d8</code>, <code>0x405750</code>, <code>0x405ac8</code>), and <code>encryptString()</code> applies a unique byte-wise bit rotation before <code>Base64::encode</code>:</p>\n        <ul>\n          <li><code>Segment1</code>: <code>rotl8(c, 1)</code> $\\rightarrow$ inverse <code>rotr8(c, 1)</code></li>\n          <li><code>Segment2</code>: <code>rotr8(c, 2)</code> $\\rightarrow$ inverse <code>rotl8(c, 2)</code></li>\n          <li><code>Segment3</code>: <code>rotl8(c, 3)</code> $\\rightarrow$ inverse <code>rotr8(c, 3)</code></li>\n          <li><code>Segment4</code>: <code>rotl8(c, 4)</code> $\\rightarrow$ inverse <code>rotr8(c, 4)</code></li>\n        </ul>\n        <h4>02 // PNG Reconstruction</h4>\n        <p>Base64-decoding each of the 4 strings, applying the inverse rotations, and concatenating the chunks produces a 2,644-byte Base64 string (<code>iVBORw0KGgoAAAANSUhEUgAAAaIAAAAc...</code>). Decoding it yields a <strong>418×28 RGBA PNG</strong> displaying the flag.</p>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>NCD2026{asdsadqefwgspdsdigoiuguweguiwefvbewuvfewivfewiv}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NCD2026{asdsadqefwgspdsdigoiuguweguiwefvbewuvfewivfewiv}\">Copy Flag</button>\n        </div>"}, "cyberdrill-scrambled-image": {"title": "Scrambled Image — SplitMix64 PRNG & Fisher–Yates Pixel Unscrambling", "url": "/writeups/cyberdrill-scrambled-image", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">Solved</b></div>\n          <div><span>Provided Files:</span> <b>Scattered Image.exe, scrambled.jpg (721×277 RGB)</b></div>\n        </div>\n        <h4>01 // Disassembly &amp; PRNG Discovery</h4>\n        <ul>\n          <li><code>main</code> invokes <code>fixJpegPixels(input_path, \"D:/Cyber Drill/2026/Question_5/solved.jpg\", 0x1337cafe, 0x5f)</code>.</li>\n          <li><code>fixJpegPixels</code> computes the unscrambled buffer in memory and returns <code>1</code> without invoking a JPEG writer—explaining why running the binary produces no output file.</li>\n          <li><code>buildPermutation(total_pixels, seed=0x1337cafe)</code> performs a Fisher–Yates shuffle (<code>i</code> from <code>n</code> down to <code>2</code>, <code>j = next_u64() % i</code>) driven by <strong>SplitMix64</strong>, mapping <code>dst[perm[i]] = src[i]</code>.</li>\n        </ul>\n        <h4>02 // Unscrambling Solver</h4>\n        <div class=\"w-code\">\n          <button class=\"w-code-copy\" type=\"button\" data-copy-code=\"1\">copy</button>\n          <pre><code>def splitmix64(state):\n    state = (state + 0x9e3779b97f4a7c15) &amp; 0xffffffffffffffff\n    z = state\n    z = ((z ^ (z &gt;&gt; 30)) * 0xbf58476d1ce4e5b9) &amp; 0xffffffffffffffff\n    z = ((z ^ (z &gt;&gt; 27)) * 0x94d049bb133111eb) &amp; 0xffffffffffffffff\n    return state, (z ^ (z &gt;&gt; 31)) &amp; 0xffffffffffffffff\n\n# Apply Fisher-Yates over 721 * 277 = 199,717 pixels with seed 0x1337cafe</code></pre>\n        </div>\n        <p>Unscrambling all 199,717 pixels reveals the banner and the 40-character hex flag at the bottom.</p>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>NCD2026{b1ccf9cae788d8277693431f1a34f33fb1bd2c70}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NCD2026{b1ccf9cae788d8277693431f1a34f33fb1bd2c70}\">Copy Flag</button>\n        </div>"}, "cyberdrill-log-analysis": {"title": "Log Analysis — Binary Digest Verification & Outlier Request", "url": "/writeups/cyberdrill-log-analysis", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">Solved</b></div>\n          <div><span>Files:</span> <b>Log Analysis.exe, access.log (999 lines)</b></div>\n        </div>\n        <h4>01 // Binary &amp; Hash Extraction</h4>\n        <ul>\n          <li><code>extract_ip_method</code> parses each line in <code>access.log</code> into <code>&lt;IP&gt;-&lt;METHOD&gt;</code>, yielding 20 unique pairs.</li>\n          <li><code>hashify</code> derives a 32-byte <code>PBKDF2-HMAC-SHA256</code> key (100,000 iterations) using the 16-byte salt at <code>0x406005</code> (<code>1234567890asdfgh</code>) and compares against 19 hardcoded digests at <code>0x405020</code> (offset <code>0x3a20</code>), while <code>main</code> ignores the return value.</li>\n        </ul>\n        <h4>02 // Outlier Identification</h4>\n        <p>Evaluating all 20 unique pairs matched 19 digests and isolated 1 non-matching malicious request:</p>\n        <ul>\n          <li><code>secret_salt</code>: <code>1234567890asdfgh</code></li>\n          <li><code>malicious_request</code>: <code>122.252.225.208-POST</code></li>\n          <li><code>SHA1(\"1234567890asdfgh\" + \"122.252.225.208-POST\")</code> = <code>5eda63865e37fc06e5a10d527bac35787a976d2d</code></li>\n        </ul>\n        <h4>03 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>NCD2026{5eda63865e37fc06e5a10d527bac35787a976d2d}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NCD2026{5eda63865e37fc06e5a10d527bac35787a976d2d}\">Copy Flag</button>\n        </div>"}, "cyberdrill-four-breadcrumbs": {"title": "The Four Breadcrumbs — Stripped 64-bit ELF Analysis", "url": "/writeups/cyberdrill-four-breadcrumbs", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">Solved</b></div>\n          <div><span>File:</span> <b>A0_breadcrumbs (stripped 64-bit Linux ELF)</b></div>\n        </div>\n        <h4>01 // Analysis &amp; Solution</h4>\n        <p>Inspecting embedded strings in <code>A0_breadcrumbs</code> reveals three indexed fragments:</p>\n        <ul>\n          <li><code>[00] DRILL{strings_</code></li>\n          <li><code>[01] leave_</code></li>\n          <li><code>[02] breadcrumbs}</code></li>\n        </ul>\n        <p>Assembling them in index order (<code>00</code>, <code>01</code>, <code>02</code>) and passing the combined string to <code>./A0_breadcrumbs</code> outputs <code>ARCHIVE RESTORED</code>.</p>\n        <h4>02 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>DRILL{strings_leave_breadcrumbs}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"DRILL{strings_leave_breadcrumbs}\">Copy Flag</button>\n        </div>"}, "cyberdrill-one-eyed-mask": {"title": "The One-Eyed Mask — Stripped ELF .rodata XOR Recovery", "url": "/writeups/cyberdrill-one-eyed-mask", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">Solved</b></div>\n          <div><span>File:</span> <b>A0_5_one_eyed_mask (stripped 64-bit Linux ELF)</b></div>\n        </div>\n        <h4>01 // .rodata Extraction &amp; Unmasking</h4>\n        <p>Dumping <code>.rodata</code> in <code>A0_5_one_eyed_mask</code> reveals:</p>\n        <ul>\n          <li>Single-byte mask at <code>0x402020</code>: <code>0x5a</code> (<code>'Z'</code>)</li>\n          <li>32-byte masked secret at <code>0x402040</code>: <code>1e081316162135343f0538232e3f052235280533290534352e05373b3d333927</code></li>\n        </ul>\n        <p>XORing every byte with <code>0x5a</code> recovers the flag, which passes verification in <code>./A0_5_one_eyed_mask</code> (<code>MASK REMOVED</code>).</p>\n        <h4>02 // Flag Capture</h4>\n        <div class=\"w-flag\">\n          <span>Captured Flag: <code>DRILL{one_byte_xor_is_not_magic}</code></span>\n          <button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"DRILL{one_byte_xor_is_not_magic}\">Copy Flag</button>\n        </div>"}, "cyberdrill-email-security": {"title": "Email Security (Stages 1–5) — Phishing Headers, Lookalike & HTML Smuggling", "url": "/writeups/cyberdrill-email-security", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>MISC / Email Security (5 Stages)</b></div>\n          <div><span>Status:</span> <b style=\"color:var(--mint)\">All 5 Solved</b></div>\n          <div><span>Artifacts:</span> <b>artifact.html, INV-99281_Remittance.html, INV-99281_Invoice_Notice.pdf</b></div>\n        </div>\n        <h4>01 // Stage 1 — Internal Relay Hostname</h4>\n        <p>Chronological <code>Received</code> headers show <code>DESKTOP-9K2L8P</code> (<code>203.0.113.199</code>) first authenticated/relayed at <code>Received: from (helo=api-worker-09.internal)</code>.</p>\n        <div class=\"w-flag\"><span>Stage 1 Flag: <code>NDC2026{api-worker-09.internal}</code></span><button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NDC2026{api-worker-09.internal}\">Copy Flag</button></div>\n\n        <h4>02 // Stage 2 — Upstream IP &amp; Sender Timezone</h4>\n        <p>Inspecting <code>X-Forwarded-For: 192.0.2.88, 203.0.113.199</code> yields earliest IP <code>192.0.2.88</code>, and <code>Received: from unknown (HELO DESKTOP-9K2L8P) ... Mon, 30 Nov 2026 11:21:54 -0300</code> yields timezone offset <code>-0300</code>.</p>\n        <div class=\"w-flag\"><span>Stage 2 Flag: <code>NDC2026{192.0.2.88, -0300}</code></span><button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NDC2026{192.0.2.88, -0300}\">Copy Flag</button></div>\n\n        <h4>03 // Stage 3 — Lookalike Domain in Reply-To</h4>\n        <p>Header inspection revealed homoglyph substitution (<code>1</code> instead of <code>l</code>): <code>Reply-To: \"Vendor Billing Support\" &lt;billing@vendor-bi1ling.example.net&gt;</code>.</p>\n        <div class=\"w-flag\"><span>Stage 3 Flag: <code>NDC2026{vendor-bi1ling.example.net}</code></span><button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"NDC2026{vendor-bi1ling.example.net}\">Copy Flag</button></div>\n\n        <h4>04 // Stage 4 — Nested Base64 MIME Redirector</h4>\n        <p>Base64-decoding the <code>text/html</code> MIME body exposes tracker redirect parameter <code>u=aHR0cDovL2FudGktdmVuZG9yLWJpbGxpbmcuZXhhbXBsZS5vcmcvYXV0aC9yZW1pdD9zZXNzaW9uPUNURnttMW0zX2IwdW5kNHJ5XzRuZF80dXRoX2J5cDRzc18yMDI2fQ==</code>, which decodes to the session flag.</p>\n        <div class=\"w-flag\"><span>Stage 4 Flag: <code>CTF{m1m3_b0und4ry_4nd_4uth_byp4ss_2026}</code></span><button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"CTF{m1m3_b0und4ry_4nd_4uth_byp4ss_2026}\">Copy Flag</button></div>\n\n        <h4>05 // Stage 5 — HTML Smuggling Payload</h4>\n        <p><code>INV-99281_Remittance.html</code> embeds <code>const payloadB64 = \"Q1RGe2h0bWxfc211Z2dsaW5nX3BheWxvYWRfZGV0ZWN0ZWR9\";</code>, decoding directly to the final stage flag.</p>\n        <div class=\"w-flag\"><span>Stage 5 Flag: <code>CTF{html_smuggling_payload_detected}</code></span><button class=\"w-flag-copy\" type=\"button\" data-copy-flag=\"CTF{html_smuggling_payload_detected}\">Copy Flag</button></div>"}, "cyberdrill-partial-re": {"title": "CyberDrill 2026 — Partially Solved RE Challenges Analysis", "url": "/writeups/cyberdrill-partial-re", "content": "<div class=\"w-meta-row\">\n          <div><span>Event:</span> <b>CyberDrill 2026</b></div>\n          <div><span>Category:</span> <b>Reverse Engineering (Partial Findings)</b></div>\n          <div><span>Status:</span> <b style=\"color:#fbbf24\">Partial Research</b></div>\n          <div><span>Files:</span> <b>Certain Words.exe, words.txt, Html Output.exe</b></div>\n        </div>\n        <h4>01 // Select Certain Words from a List</h4>\n        <ul>\n          <li><code>join_specific_lines</code> applies <code>transformLineNumbers</code> (<code>arr[i] - i</code>) to 15 hardcoded values, yielding 1-indexed line numbers: <code>1477,469,1688,1287,856,1569,1980,1008,1677,718,1068,1386,763,1590,935</code>.</li>\n          <li><code>rearrange_words</code> reorders those words into: <i>\"She traveled because it cost the same as therapy and was a lot more enjoyable\"</i>.</li>\n          <li><b>Note:</b> Candidate <code>NCD2026{902b03a0c737deee7ebbcb77cd2d3faadd6493c3}</code> (exact <code>SHA1(line_numbers+sentence)</code>) was rejected by the scoreboard.</li>\n        </ul>\n        <h4>02 // HTML Output</h4>\n        <ul>\n          <li><code>ksyhetfhkdsvbeiu</code> decodes the 24-byte <code>secret_salt</code> via XOR <code>0x5a</code>: <code>u6kKGSsTgrAOa0`Oldnk]18 </code> (with trailing space).</li>\n          <li><code>transform_string(s)</code> constructs <code>last3 + first3 + last3 + first3</code> with <code>_</code> appended after each character.</li>\n          <li><code>hashify</code> computes <code>PBKDF2-HMAC-SHA256(transformed, secret_salt, 100000, 32)</code> against target hash <code>1de4def597ae7c90e99aac612c0616e33199e7e2fdada9a7cd1348903f227b16</code>.</li>\n          <li><b>Note:</b> The original <code>solution_sentence</code> is not embedded in the binary and remained unrecovered within tested wordlists/masks.</li>\n        </ul>"}};
  var wModal = document.getElementById('writeupModal');
  var wModalTitle = document.getElementById('wModalTitle');
  var wModalBody = document.getElementById('wModalBody');
  var wModalClose = document.getElementById('wModalClose');
  var wModalPermalink = document.getElementById('wModalPermalink');

  function openWriteup(id) {
    var data = writeupData[id];
    if (!data || !wModal) {
      if (id) window.location.href = '/writeups/' + id;
      return;
    }
    wModalTitle.textContent = data.title;
    if (wModalPermalink) wModalPermalink.href = data.url;
    wModalBody.innerHTML = data.content;
    renderMath(wModalBody);
    wModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeWriteup() {
    if (!wModal) return;
    wModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (wModalClose) wModalClose.addEventListener('click', closeWriteup);
  if (wModal) {
    wModal.addEventListener('click', function (e) {
      if (e.target === wModal) closeWriteup();
    });
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeLb();
      if (wModal && wModal.classList.contains('open')) closeWriteup();
    }
  });

  // writeup category filtering
  var filterBtns = document.querySelectorAll('#writeupFilters .filter-btn');
  var writeupGroups = document.querySelectorAll('#writeups .w-group');
  var writeupCards = document.querySelectorAll('#writeups .writeup-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      writeupCards.forEach(function (card) {
        if (cat === 'all' || card.getAttribute('data-category') === cat) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
      writeupGroups.forEach(function (group) {
        var hasVisible = false;
        group.querySelectorAll('.writeup-card').forEach(function (c) {
          if (c.style.display !== 'none') hasVisible = true;
        });
        group.style.display = hasVisible ? 'block' : 'none';
      });
    });
  });

  // delegated clicks for writeups, code snippets, and flag copy buttons (zero inline onclick)
  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-writeup]');
    if (openBtn) {
      openWriteup(openBtn.getAttribute('data-writeup'));
      return;
    }
    var codeBtn = e.target.closest('[data-copy-code]');
    if (codeBtn) {
      var pre = codeBtn.nextElementSibling;
      if (pre) {
        navigator.clipboard.writeText(pre.innerText).then(function () {
          codeBtn.textContent = 'copied ✓';
          setTimeout(function () { codeBtn.textContent = 'copy'; }, 1800);
        });
      }
      return;
    }
    var flagBtn = e.target.closest('[data-copy-flag]');
    if (flagBtn) {
      var flagVal = flagBtn.getAttribute('data-copy-flag');
      if (flagVal) {
        navigator.clipboard.writeText(flagVal).then(function () {
          flagBtn.textContent = 'Copied!';
          setTimeout(function () { flagBtn.textContent = 'Copy Flag'; }, 1800);
        });
      }
    }
  });
})();
