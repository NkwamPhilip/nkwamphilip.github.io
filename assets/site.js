(function(){
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- full / academic view, remembered from page to page ---------------- */
  var viewBtn = $('#viewBtn'), page = document.body.getAttribute('data-page') || 'home';
  var ACADEMIC = ['home', 'research', 'awards', 'projects', 'features', 'news', 'contact'];
  function viewLabel(){
    var ac = root.getAttribute('data-view') === 'academic';
    $('.l', viewBtn).textContent = ac ? 'click to view full website' : 'click to view academic website';
    $('.s', viewBtn).textContent = ac ? 'full view' : 'academic view';
  }
  viewLabel();
  try{   /* ?view=academic was applied before first paint; keep the address clean */
    var u = new URL(location.href);
    if(u.searchParams.has('view')){ u.searchParams.delete('view'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  }catch(e){}
  viewBtn.addEventListener('click', function(){
    var v = root.getAttribute('data-view') === 'academic' ? 'full' : 'academic';
    root.setAttribute('data-view', v);
    try{ localStorage.setItem('view', v); }catch(e){}
    viewLabel();
    if(v === 'academic' && ACADEMIC.indexOf(page) < 0){ location.href = 'index.html'; return; }
    if(page === 'home') scrollTo({top: 0, behavior: 'auto'});
    revealVisible();
  });

  /* ---------------- light / dark theme ---------------- */
  var themeBtn = $('#themeBtn'), themeMeta = $('meta[name="theme-color"]');
  function setTheme(light, save){
    if(light) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    themeMeta.setAttribute('content', light ? '#ffffff' : '#070707');
    themeBtn.setAttribute('aria-pressed', String(light));
    themeBtn.title = light ? 'Switch to dark theme' : 'Switch to light theme';
    if(save){ try{ localStorage.setItem('theme', light ? 'light' : 'dark'); }catch(e){} }
  }
  setTheme(root.getAttribute('data-theme') === 'light', false);
  themeBtn.addEventListener('click', function(){ setTheme(root.getAttribute('data-theme') !== 'light', true); });

  /* ---------------- long lists: the first few, the rest behind "show all" ---------------- */
  $$('[data-fold]').forEach(function(box){
    var keep = +box.getAttribute('data-fold'), items = Array.prototype.slice.call(box.children), extra = items.slice(keep);
    if(extra.length < 2) return;
    var noun = box.getAttribute('data-noun'), btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'fold-btn';
    extra.forEach(function(el){ el.classList.add('fold-x'); });
    items[keep - 1].classList.add('fold-last');
    function label(open){
      btn.textContent = open ? '[ \u2212 show fewer ]' : '[ + show all ' + items.length + (noun ? ' ' + noun : '') + ' ]';
      btn.setAttribute('aria-expanded', String(open));
    }
    box.classList.add('folded'); label(false);
    btn.addEventListener('click', function(){
      var open = box.classList.contains('folded');
      box.classList.toggle('folded', !open); label(open);
      if(!open){ var y = btn.getBoundingClientRect().top; if(y < 0 || y > innerHeight) btn.scrollIntoView({block: 'center'}); }
      if(typeof revealVisible === 'function') revealVisible();
    });
    box.parentNode.insertBefore(btn, box.nextSibling);
  });

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $('#menuBtn'), mnav = $('#mnav');
  function closeMenu(){ mnav.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = '[ menu ]'; }
  menuBtn.addEventListener('click', function(){
    var open = mnav.hidden;
    mnav.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? '[ close ]' : '[ menu ]';
  });
  $$('a', mnav).forEach(function(a){ a.addEventListener('click', closeMenu); });
  addEventListener('resize', function(){ if(innerWidth > 1120) closeMenu(); });

  /* ---------------- cv.pdf: hide every CV link until the file actually exists ---------------- */
  function hideCv(){ $$('a[href="cv.pdf"]').forEach(function(a){ a.hidden = true; }); }
  if(location.protocol === 'file:'){ hideCv(); }
  else { fetch('cv.pdf', {method: 'HEAD', cache: 'no-store'}).then(function(r){ if(!r.ok) hideCv(); }).catch(hideCv); }

  /* ---------------- $ whoami ---------------- */
  var typed = $('#typed');
  if(typed && !reduce){
    var word = typed.textContent, i = 0;
    typed.textContent = '';
    setTimeout(function tick(){
      typed.textContent = word.slice(0, ++i);
      if(i < word.length) setTimeout(tick, 85 + Math.random() * 70);
    }, 450);
  }

  /* ---------------- reveal on scroll ---------------- */
  var io = null;
  function revealVisible(){
    $$('.rv:not(.in)').forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.top < innerHeight && r.bottom > 0) el.classList.add('in');
    });
  }
  if(!reduce && 'IntersectionObserver' in window){
    io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, {rootMargin: '0px 0px -6% 0px', threshold: 0.04});
    $$('.rv').forEach(function(el){ io.observe(el); });
  } else {
    $$('.rv').forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------------- story page only ---------------- */
  if($('#sx') && $('#story .story')) (function(){
  /* ---------------- story: the chapters are read from the timeline, the one place to edit them ---------------- */
  var storyOl = $('#story .story');
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  var pad = function(n){ return String(n).padStart(2, '0'); };
  var chapters = $$('#story .story > li').map(function(li){
    var body = $('.ch-txt', li), extras = $$('.readout, .spot', li), when = $('.when', li).textContent.trim();
    var photos = $$('.ph > a', li).map(function(a){
      var fig = a.closest('figure'), cap = $('figcaption', fig), b = $('b', cap), num = b ? b.textContent : '';
      return { a: a, src: a.getAttribute('href'), alt: $('img', a).alt, num: num, contain: fig.classList.contains('fig'),
               ar: parseFloat(fig.style.getPropertyValue('--ar')) || 1.333,
               cap: cap.textContent.replace(num, '').replace(/\s+/g, ' ').trim() };
    });
    var words = ((body ? body.textContent : '') + ' ' + extras.map(function(e){ return e.textContent; }).join(' ')).trim().split(/\s+/).length;
    var dur = Math.max(photos.length * 5200, words / 3.4 * 1000, 8000);
    return { li: li, when: when, short: when.replace(/^ch\.\d+\s*·\s*/, ''),
             title: $('.what', li).textContent.trim(), body: body ? body.innerHTML : '',
             extra: extras.map(function(e){ return e.outerHTML; }).join(''),
             photos: photos, end: !photos.length, dur: dur, step: dur / Math.max(1, photos.length) };
  });

  /* ---------------- the full timeline: folded under the player, lit up as you scroll ---------------- */
  var tlWrap = $('#tlWrap'), tlToggle = $('#tlToggle'), scrub = $('#scrub');
  chapters.forEach(function(c, i){
    var b = document.createElement('button');
    b.type = 'button'; b.title = c.title; b.setAttribute('aria-label', 'Chapter ' + (i + 1) + ': ' + c.title);
    b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = pad(i + 1); b.lastChild.textContent = c.short;
    b.addEventListener('click', function(){ c.li.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}); });
    scrub.appendChild(b);
  });
  scrub.appendChild(document.createElement('i'));
  scrub.hidden = false;
  var scrubBtns = $$('button', scrub), ticking = false;
  function lightUp(){
    ticking = false;
    var r = storyOl.getBoundingClientRect();
    if(!r.height) return;
    var line = innerHeight * 0.42, prog = Math.max(0, Math.min(1, (line - r.top) / r.height)), act = -1;
    chapters.forEach(function(c, i){ var on = c.li.getBoundingClientRect().top < line; c.li.classList.toggle('passed', on); if(on) act = i; });
    storyOl.style.setProperty('--prog', prog.toFixed(4));
    scrub.style.setProperty('--sp', prog.toFixed(4));
    scrubBtns.forEach(function(b, i){ b.classList.toggle('on', i === act); });
  }
  addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(lightUp); } }, {passive: true});
  addEventListener('resize', lightUp);
  var tlSub = 'the same ' + chapters.length + ' chapters with every photo, in one scroll';
  $('.tl-s', tlToggle).textContent = tlSub;
  function unfold(v){
    tlWrap.classList.toggle('open', v);
    tlToggle.setAttribute('aria-expanded', String(v));
    $('.tl-l', tlToggle).textContent = v ? 'Fold the timeline' : 'Read the full timeline';
    $('.tl-s', tlToggle).textContent = v ? 'back to the player above' : tlSub;
    if(v){ revealVisible(); lightUp(); return; }
    var html = document.documentElement, sb = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto'; tlToggle.scrollIntoView({block: 'center'}); html.style.scrollBehavior = sb;
  }
  tlToggle.addEventListener('click', function(){ unfold(!tlWrap.classList.contains('open')); });

  /* ---------------- story player: on the page, with the written chapters beside it ---------------- */
  var sx = $('#sx'), sp = $('#sp'), sl = $('#sl'), spBars = $('#spBars'), spFig = $('#spFig'), spFrame = $('#spFrame');
  var spImg = $('#spImg'), spTitle = $('#spTitle'), spCap = $('#spCap'), spPlay = $('#spPlay'), spPrev = $('#spPrev');
  var spNext = $('#spNext'), spFull = $('#spFull'), bgA = $('#spBgA'), bgB = $('#spBgB'), bgOn = null;
  var ci = -1, pi = 0, playing = false, stepStart = 0, stepDone = 0, raf = 0, typer = 0, swapT = 0;
  var full = false, userPaused = false, inView = false, opener = null;
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4.8v14.4L19.6 12z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.8h4v14.4h-4zM13.5 4.8h4v14.4h-4z"/></svg>',
    grow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    shrink: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'
  };

  var nPhotos = chapters.reduce(function(n, c){ return n + c.photos.length; }, 0);
  var mins = Math.max(1, Math.round(chapters.reduce(function(n, c){ return n + (c.end ? 0 : c.dur); }, 0) / 60000));
  $('#slMeta').textContent = '// ' + chapters.length + ' chapters · ' + nPhotos + ' photos · about ' + mins + ' min';

  var rows = chapters.map(function(c, i){
    var seg = document.createElement('button');
    seg.type = 'button'; seg.className = 'sp-seg'; seg.setAttribute('aria-label', 'Chapter ' + (i + 1) + ': ' + c.title);
    seg.innerHTML = '<span><i></i></span>';
    seg.addEventListener('click', function(){ go(i, 0); });
    spBars.appendChild(seg);

    var li = document.createElement('li');
    li.className = 'sl-i';
    li.innerHTML = '<span class="sl-fill"></span><div class="sl-top"><button type="button" class="sl-h"><span class="sl-n"></span>' +
      '<span class="sl-t"></span><span class="sl-w"></span></button><button type="button" class="sl-play">▶ play from here</button></div>' +
      '<div class="sl-body"><div><div class="sl-text"></div><div class="sl-extra"></div></div></div>';
    $('.sl-n', li).textContent = pad(i + 1);
    $('.sl-t', li).textContent = c.title;
    $('.sl-w', li).textContent = c.short;
    $('.sl-text', li).innerHTML = c.body;
    $('.sl-extra', li).innerHTML = c.extra;
    $('.sl-h', li).setAttribute('aria-label', 'Show chapter ' + (i + 1) + ': ' + c.title);
    $('.sl-play', li).setAttribute('aria-label', 'Play from chapter ' + (i + 1));
    $('.sl-h', li).addEventListener('click', function(){ go(i, 0); });
    $('.sl-play', li).addEventListener('click', function(){ playFrom(i); });
    sl.appendChild(li);

    /* inside the folded timeline: "play from here" goes back up to the player; a photo opens it full screen */
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'play'; b.textContent = '▶ play from here';
    b.setAttribute('aria-label', 'Play the story from chapter ' + (i + 1));
    b.addEventListener('click', function(){ sp.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'}); playFrom(i); });
    $('.when', c.li).appendChild(b);
    c.photos.forEach(function(ph, k){ ph.a.addEventListener('click', function(e){ e.preventDefault(); openFull(i, k, false); }); });

    return { seg: $('i', seg), li: li };
  });

  function fill(frac){
    rows.forEach(function(r, i){ r.seg.style.width = (i < ci ? 100 : i > ci ? 0 : Math.min(100, frac * 100)) + '%'; });
    if(rows[ci]) rows[ci].li.style.setProperty('--cp', Math.min(1, frac).toFixed(4));
  }
  function setBg(src){
    if(bgOn && bgOn.getAttribute('src') === src) return;
    var nxt = bgOn === bgA ? bgB : bgA;
    nxt.src = src; nxt.classList.add('on');
    if(bgOn) bgOn.classList.remove('on');
    bgOn = nxt;
  }
  function type(text){
    clearTimeout(typer);
    if(reduce){ spTitle.textContent = text; return; }
    var t = document.createTextNode(''), cur = document.createElement('span'), k = 0;
    cur.className = 'cur'; cur.textContent = '_';
    spTitle.textContent = ''; spTitle.appendChild(t); spTitle.appendChild(cur);
    (function step(){
      t.data = text.slice(0, ++k);
      typer = k < text.length ? setTimeout(step, 24) : setTimeout(function(){ cur.remove(); }, 1200);
    })();
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
  function loop(now){
    raf = 0;
    var c = chapters[ci];
    if(!c || c.end) return;
    var e = stepDone + (playing ? now - stepStart : 0);
    fill((pi * c.step + Math.min(e, c.step)) / c.dur);
    if(!playing) return;
    if(e >= c.step) next();
    kick();
  }
  function setPlaying(v){
    if(v && (ci < 0 || chapters[ci].end)) v = false;
    if(v === playing) return;
    var now = performance.now();
    if(v) stepStart = now; else stepDone += now - stepStart;
    playing = v;
    sp.classList.toggle('paused', !v);
    spPlay.innerHTML = v ? ICON.pause : ICON.play;
    spPlay.setAttribute('aria-label', v ? 'Pause' : 'Play');
    $('#spState').lastChild.textContent = v ? 'playing' : 'paused';
    kick();
  }
  function togglePlay(){
    if(chapters[ci].end){ userPaused = false; go(0, 0); setPlaying(true); return; }
    userPaused = playing;
    setPlaying(!playing);
  }
  function playFrom(i){ userPaused = false; go(i, 0); setPlaying(true); }
  function nav(){
    var c = chapters[ci];
    spPrev.disabled = ci === 0 && pi === 0;
    spNext.disabled = c.end;
    $('#spPos').textContent = 'ch.' + pad(ci + 1) + '/' + pad(chapters.length);
    $('#spStep').textContent = c.end ? 'the end' : (pi + 1) + ' / ' + c.photos.length;
    $('#spLive').textContent = 'Chapter ' + (ci + 1) + ' of ' + chapters.length + ': ' + c.title +
      (c.end ? '' : ', photo ' + (pi + 1) + ' of ' + c.photos.length);
  }
  function photo(p){
    var c = chapters[ci], ph = c.photos[p];
    pi = p; stepDone = 0; stepStart = performance.now(); nav();
    spFig.classList.add('out');
    clearTimeout(swapT);
    swapT = setTimeout(function(){
      var show = function(){
        if(chapters[ci].photos[pi] !== ph) return;   /* the viewer moved on while this photo loaded */
        spFrame.style.setProperty('--ar', ph.ar);
        spFrame.style.setProperty('--ox', [30, 68, 50, 40, 62].at((ci + p) % 5) + '%');
        spFrame.style.setProperty('--oy', [42, 56, 34, 60, 46].at((ci * 3 + p) % 5) + '%');
        spFrame.style.setProperty('--kb', c.step + 'ms');
        spFrame.classList.toggle('contain', ph.contain);
        spFrame.classList.remove('kb'); void spFrame.offsetWidth;
        if(!reduce && !ph.contain) spFrame.classList.add('kb');
        spCap.textContent = '';
        var b = document.createElement('b'); b.textContent = ph.num;
        spCap.appendChild(b); spCap.appendChild(document.createTextNode(ph.cap));
        spFig.classList.remove('out');
        setBg(ph.src);
        stepDone = 0; stepStart = performance.now();
      };
      spImg.alt = ph.alt; spImg.src = ph.src;
      (spImg.decode ? spImg.decode() : Promise.resolve()).then(show, show);
    }, reduce ? 0 : 200);
    var nx = c.photos[p + 1] || (chapters[ci + 1] && chapters[ci + 1].photos[0]);
    if(nx){ var pre = new Image(); pre.src = nx.src; }
  }
  function go(i, p){
    if(i < 0 || i >= chapters.length) return;
    var changed = i !== ci;
    ci = i;
    var c = chapters[ci];
    if(changed){
      $('#spWhen').textContent = c.when;
      type(c.title);
      rows.forEach(function(r, k){
        r.li.classList.toggle('on', k === ci);
        r.li.classList.toggle('done', k < ci);
        r.li.style.setProperty('--cp', k < ci ? 1 : 0);
      });
      listTo(ci, !reduce);
    }
    sp.classList.toggle('is-end', c.end);
    $('#spEnd').hidden = !c.end;
    spFig.hidden = c.end;
    if(c.end){ pi = 0; setPlaying(false); fill(1); setBg('img/portrait.jpg'); spCap.textContent = ''; nav(); }
    else photo(Math.max(0, Math.min(c.photos.length - 1, p || 0)));
    if(full) setHash();
  }
  function next(){
    var c = chapters[ci];
    if(c.end) return;
    if(pi < c.photos.length - 1) photo(pi + 1); else go(ci + 1, 0);
  }
  function prev(){
    if(pi > 0 && !chapters[ci].end) photo(pi - 1);
    else if(ci > 0) go(ci - 1, chapters[ci - 1].photos.length - 1);
  }
  function setHash(){
    try{ history.replaceState(null, '', location.pathname + location.search + '#walkthrough-' + (ci + 1)); }catch(e){}
  }
  function setFull(v){
    if(v === full) return;
    full = v;
    sx.classList.add('in');
    sx.classList.toggle('full', v);
    document.body.style.overflow = v ? 'hidden' : '';
    spFull.innerHTML = v ? ICON.shrink : ICON.grow;
    spFull.setAttribute('aria-label', v ? 'Leave full screen' : 'Full screen');
    if(v){ opener = document.activeElement; sp.focus({preventScroll: true}); setHash(); }
    else {
      try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
      if(!inView) setPlaying(false);
      if(opener && opener.focus && sx.contains(opener) === false) opener.focus({preventScroll: true});
    }
    setTimeout(function(){ listTo(ci, false); }, 40);
  }
  /* scroll the list to where the playing chapter will sit once the others have folded:
     every chapter above it counts without its text, whatever its fold animation is doing */
  function listTo(i, smooth){
    var top = rows[0].li.offsetTop;
    for(var k = 0; k < i; k++) top += rows[k].li.offsetHeight - $('.sl-body', rows[k].li).offsetHeight;
    sl.scrollTo({top: Math.max(0, top - 4), behavior: smooth ? 'smooth' : 'auto'});
  }
  function openFull(i, p, autoplay){
    setPlaying(false); go(i, p); setFull(true);
    userPaused = !autoplay;
    setPlaying(!!autoplay && !reduce);
  }

  spPlay.addEventListener('click', togglePlay);
  spPrev.addEventListener('click', prev);
  spNext.addEventListener('click', next);
  spFull.addEventListener('click', function(){ setFull(!full); });
  $('#spReplay').addEventListener('click', function(){ playFrom(0); });

  /* tap the right of the photo for next, the left for back; swipe sideways; hold to pause */
  var stage = $('#spStage'), down = null, holdT = 0, held = false, holdPlay = false;
  stage.addEventListener('pointerdown', function(e){
    if(chapters[ci].end || e.button !== 0) return;
    down = {x: e.clientX, y: e.clientY}; held = false; holdPlay = playing;
    clearTimeout(holdT);
    holdT = setTimeout(function(){ held = true; setPlaying(false); }, 300);
  });
  stage.addEventListener('pointerup', function(e){
    clearTimeout(holdT);
    if(!down) return;
    var dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if(held){ held = false; if(holdPlay) setPlaying(true); return; }
    if(Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)){ if(dx < 0) next(); else prev(); return; }
    if(Math.abs(dy) > 24) return;   /* a vertical drag is the page scrolling, not a tap */
    var r = stage.getBoundingClientRect();
    if(e.clientX < r.left + r.width * 0.35) prev(); else next();
  });
  stage.addEventListener('pointercancel', function(){
    clearTimeout(holdT);
    if(held && holdPlay) setPlaying(true);
    held = false; down = null;
  });

  function keys(e){
    var k = e.key, tag = document.activeElement ? document.activeElement.tagName : '';
    if(k === 'Escape' && full){ e.preventDefault(); setFull(false); return; }
    if(k === 'Tab' && full){
      var f = $$('button, a[href]', sx).filter(function(el){ return !el.disabled && el.offsetParent !== null; });
      if(f.length && e.shiftKey && (document.activeElement === f[0] || document.activeElement === sp)){ e.preventDefault(); f.at(-1).focus(); }
      else if(f.length && !e.shiftKey && document.activeElement === f.at(-1)){ e.preventDefault(); f[0].focus(); }
      return;
    }
    if(k === 'ArrowRight'){ e.preventDefault(); next(); }
    else if(k === 'ArrowLeft'){ e.preventDefault(); prev(); }
    else if(full && (k === 'ArrowDown' || k === 'PageDown')){ e.preventDefault(); go(ci + 1, 0); }
    else if(full && (k === 'ArrowUp' || k === 'PageUp')){ e.preventDefault(); go(ci - 1, 0); }
    else if(k === ' ' && !/^(BUTTON|A)$/.test(tag)){ e.preventDefault(); togglePlay(); }
    else if((k === 'f' || k === 'F') && !e.metaKey && !e.ctrlKey){ e.preventDefault(); setFull(!full); }
  }
  sx.addEventListener('keydown', function(e){ if(!full) keys(e); });
  addEventListener('keydown', function(e){ if(full && !e.defaultPrevented) keys(e); });

  /* plays by itself while it's on screen, pauses when scrolled away; never against a pause the visitor chose */
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        inView = en.isIntersecting && en.intersectionRatio >= 0.5;
        if(full) return;
        if(inView && !userPaused && !reduce && !document.hidden) setPlaying(true);
        else if(!inView) setPlaying(false);
      });
    }, {threshold: [0, 0.5, 1]}).observe(sp);
  }
  document.addEventListener('visibilitychange', function(){
    if(document.hidden) setPlaying(false);
    else if((inView || full) && !userPaused && !reduce) setPlaying(true);
  });

  go(0, 0);

  /* #walkthrough or #walkthrough-4 opens the player full screen, so a chapter can be shared as a link */
  var deep = location.hash.match(/^#walkthrough(?:-(\d+))?$/);
  if(deep && chapters.length) openFull(Math.min(chapters.length, parseInt(deep[1], 10) || 1) - 1, 0, true);
  })();
})();
