window.createInteractivePlayer = function (mediaItems) {
  // shortcut: one player per page; scope IDs if multiple embeds are needed.
  const $ = id => document.getElementById(`iv-${id}`);
  const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  const player = $('player');
  const publicPlayer = Boolean(player.closest('.iv-public-player'));
  let graph = null, currentScene = null;

  function updatePlayerToggle() {
    const button = $('player-toggle'), playing = !player.paused && !player.ended;
    const unavailable = player.hidden || !player.getAttribute('src') || Boolean(player.error);
    button.hidden = unavailable || playing;
    $('player-pause').hidden = unavailable || !playing;
    button.dataset.playing = String(playing);
    button.setAttribute('aria-label', playing ? 'Jeda video' : 'Putar video');
    button.title = button.getAttribute('aria-label');
  }
  function showChoices(choices) {
    const description = currentScene.description?.trim();
    $('player-choices').innerHTML = (choices.length && description ? `<p class="iv-player-question">${escape(description)}</p>` : '') + choices.map(({choice, index}) => `<button type="button" class="iv-button" data-preview-choice="${index}">${escape(choice.label)} <span aria-hidden="true">→</span></button>`).join('');
    if (!choices.length && !currentScene.choices.length) $('player-message').textContent = publicPlayer ? 'Akhir cerita.' : 'Akhir cerita. Gunakan “Ulang dari awal” untuk mencoba alur lain.';
    else if (choices.length) $('player-message').textContent = 'Apa yang terjadi selanjutnya? Pilih jalan ceritamu.';
  }
  function playScene(id) {
    currentScene = graph.scenes.find(item => item.id === id);
    if (!currentScene) return;
    const file = mediaItems.find(item => Number(item.id) === currentScene.mediaId);
    $('player-choices').replaceChildren();
    $('player-message').textContent = file ? (publicPlayer ? '' : 'Putar video, lalu pilih jalan cerita saat pilihan muncul.') : 'Video tidak tersedia. Kamu tetap bisa memilih jalan cerita.';
    if ($('player-scene')) $('player-scene').textContent = currentScene.title;
    player.pause(); player.hidden = !file;
    if (file) { player.src = file.fileAddress; player.load(); }
    else { player.removeAttribute('src'); player.load(); showChoices(currentScene.choices.map((choice, index) => ({choice, index}))); }
    updatePlayerToggle();
  }
  ['play', 'pause', 'ended', 'emptied', 'loadedmetadata', 'error'].forEach(type => player.addEventListener(type, updatePlayerToggle));
  $('player-pause').addEventListener('click', () => player.pause());
  $('player-toggle').addEventListener('click', async () => {
    const source = player.getAttribute('src');
    try {
      if (player.paused || player.ended) await player.play();
      else player.pause();
    } catch (error) {
      if (error.name !== 'AbortError' && graph && player.getAttribute('src') === source) $('player-message').textContent = 'Video belum dapat diputar. Coba lagi atau periksa file videonya.';
    }
    updatePlayerToggle();
  });
  player.addEventListener('ended', () => { if (currentScene) showChoices(currentScene.choices.map((choice, index) => ({choice, index}))); });
  player.addEventListener('timeupdate', () => {
    if (!currentScene || player.paused) return;
    const due = currentScene.choices.map((choice, index) => ({choice, index})).filter(({choice}) => choice.timeSec !== null && choice.timeSec !== undefined && Number(choice.timeSec) <= player.currentTime);
    const shown = new Set([...$('player-choices').querySelectorAll('[data-preview-choice]')].map(button => Number(button.dataset.previewChoice)));
    if (due.some(({index}) => !shown.has(index))) showChoices(due);
  });
  player.addEventListener('error', () => {
    if (!currentScene || !player.getAttribute('src')) return;
    showChoices(currentScene.choices.map((choice, index) => ({choice, index})));
    $('player-message').textContent = 'Video tidak dapat diputar. Periksa file/codec (MOV tidak didukung semua browser). Pilihan alur tetap bisa dicoba.';
  });
  $('player-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-preview-choice]');
    if (button && currentScene) playScene(currentScene.choices[Number(button.dataset.previewChoice)].target);
  });
  $('restart')?.addEventListener('click', () => { if (graph) playScene(graph.startId); });
  return {
    start(value) { graph = value; playScene(graph.startId); },
    stop() { graph = null; currentScene = null; player.pause(); player.removeAttribute('src'); player.load(); updatePlayerToggle(); },
  };
};
