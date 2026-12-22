document.getElementById('run').addEventListener('click', async () => {
  const result = document.getElementById('result'), run = document.getElementById('run');
  let frame, checks = 0;
  const check = (condition, message) => { if (!condition) throw new Error(message); checks++; };
  run.disabled = true; result.textContent = 'Running…';
  try {
    const base = new URL('../index.php', location.href);
    const response = await fetch(new URL('dashboard/interactive-player.php', base));
    check(response.ok, 'The shared markup must be readable without authentication.');
    const template = new DOMParser().parseFromString(await response.text(), 'text/html');
    template.querySelector('.iv-preview-bottom').remove();
    const markup = template.body.innerHTML;
    frame = document.createElement('iframe');
    frame.title = 'Public player sandbox';
    frame.style = 'position:absolute;left:-4000px;top:0;width:1200px;height:850px;border:0';
    const ready = new Promise(resolve => { frame.onload = resolve; });
    frame.srcdoc = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${base.href}"><link rel="stylesheet" href="client.css"><link rel="stylesheet" href="portfolio-refresh.css"><link rel="stylesheet" href="dashboard/interactive.css?v=22"></head><body class="client-page"><section class="section"><div class="container"><h2>Cerita interaktif</h2><div class="iv-preview-dialog iv-public-player" data-ui>${markup}</div></div></section><script src="dashboard/interactive-player.js?v=2"></script></body></html>`;
    document.body.append(frame); await ready;
    const win = frame.contentWindow, doc = frame.contentDocument;
    const get = id => doc.getElementById(`iv-${id}`);
    const graph = {title:'Public test', startId:'a', scenes:[
      {id:'a', title:'Awal', mediaId:null, description:'Apa pilihanmu?\n<b>Teks biasa</b>', choices:[{label:'Lanjutkan', target:'b', timeSec:3}]},
      {id:'b', title:'Selesai', mediaId:null, description:'', choices:[]},
    ]};
    const controller = win.createInteractivePlayer([{id:7, fileAddress:'data:video/webm;base64,'}]);
    controller.start(graph);
    check(get('player').hidden && get('player-toggle').hidden, 'Missing media must have a usable choice fallback without playback controls.');
    check(get('player-choices').querySelector('.iv-player-question').textContent === graph.scenes[0].description && !get('player-choices').querySelector('b'), 'Public questions must preserve line breaks and escape HTML.');
    get('player-choices').querySelector('button').click();
    check(!get('player-choices').children.length && get('player-message').textContent === 'Akhir cerita.', 'A public choice must reach its terminal target without referring to a removed restart button.');
    check(!get('restart') && !get('player-scene'), 'The landing player must work without restart and scene-name elements.');
    controller.start(graph);
    controller.stop();
    check(!get('player').getAttribute('src'), 'Stopping must release the source media.');

    const player = get('player');
    player.addEventListener('error', event => event.stopImmediatePropagation(), {capture:true});
    Object.defineProperty(player, 'error', {configurable:true, value:null});
    graph.scenes[0].mediaId = 7;
    controller.start(graph);
    check(!player.hidden && !get('player-toggle').hidden && player.paused, 'Public videos must initialize paused with the center control visible.');
    check(player.controls && player.getAttribute('controlslist') === 'nofullscreen', 'The native timeline must remain while fullscreen is suppressed.');
    check(!get('player-choices').children.length, 'Timed choices must not appear before playback.');
    check(get('player-message').textContent === '', 'Public playback must not show the removed introductory instruction.');
    const nativePlay = player.play, nativePause = player.pause;
    let playing = false;
    Object.defineProperty(player, 'paused', {configurable:true, get:() => !playing});
    player.play = async () => { playing = true; player.dispatchEvent(new win.Event('play')); };
    player.pause = () => { playing = false; player.dispatchEvent(new win.Event('pause')); };
    get('player-toggle').click();
    check(get('player-toggle').hidden && !get('player-pause').hidden, 'The center icon must disappear as soon as playback starts.');
    const activePauseBox = get('player-pause').getBoundingClientRect(), videoBox = player.getBoundingClientRect();
    check(activePauseBox.height >= 44 && activePauseBox.bottom <= videoBox.bottom - 64, 'The clickable pause surface must leave native timeline and volume controls unobstructed.');
    get('player-pause').click();
    check(!get('player-toggle').hidden && get('player-pause').hidden, 'Tapping the pause surface must restore the center icon.');
    const pauseBox = get('player-pause').getBoundingClientRect();
    player.play = nativePlay; player.pause = nativePause;
    check(pauseBox.height === 0, 'The pause surface must not remain interactive when paused.');
    Object.defineProperty(player, 'paused', {configurable:true, value:false});
    Object.defineProperty(player, 'currentTime', {configurable:true, value:2});
    player.dispatchEvent(new win.Event('timeupdate'));
    check(!get('player-choices').children.length, 'The public timer must wait for its configured second.');
    Object.defineProperty(player, 'currentTime', {configurable:true, value:3});
    player.dispatchEvent(new win.Event('timeupdate'));
    check(get('player-choices').querySelectorAll('button').length === 1 && win.getComputedStyle(player).filter === 'blur(6px)', 'Due public choices must appear over blurred video.');
    check(win.getComputedStyle(get('player-toggle')).display === 'none', 'The center control must not overlap public choices.');
    frame.style.width = '375px';
    doc.documentElement.getBoundingClientRect();
    check(doc.documentElement.scrollWidth <= win.innerWidth && get('player-choices').querySelector('button').getBoundingClientRect().height >= 44, 'The public player must fit a phone with touch-sized choices.');
    player.dispatchEvent(new win.Event('ended'));
    check(get('player-choices').querySelectorAll('button').length === graph.scenes[0].choices.length, 'Video end must expose all public branches.');
    controller.stop();
    player.dispatchEvent(new win.Event('ended'));
    check(get('player-toggle').hidden, 'Late media events after stop must not revive the playback control.');
    result.textContent = `${checks} public player checks passed. No database writes.`;
  } catch (error) {
    result.textContent = `FAILED after ${checks} checks: ${error.message}`;
  } finally {
    frame?.remove(); run.disabled = false;
  }
});
