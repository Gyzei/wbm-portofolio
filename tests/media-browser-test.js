document.getElementById('run').addEventListener('click', async () => {
  const run = document.getElementById('run'), result = document.getElementById('result');
  let frame, checks = 0;
  const check = (condition, message) => { if (!condition) throw new Error(message); checks++; };
  run.disabled = true; result.textContent = 'Running…';
  try {
    const base = new URL('../admin.php?page=media', location.href);
    // shortcut: decode checks use an existing MP4; add a dedicated fixture if that source is removed.
    const cards = Array.from({length:25}, (_, index) => {
      const name = index === 0 ? 'ClipA.mp4' : index === 1 ? 'ClipB.webm' : `Document${index}.pdf`;
      const video = index < 2 ? `<video data-media-thumbnail data-src="${index === 0 ? 'assets/video/e5294d6d9324fc41b627fc98e06c916e.mp4#t=0.1' : 'data:video/webm;base64,'}" muted playsinline preload="none" aria-label="Thumbnail ${name}"></video>` : '';
      return `<article class="media-card" data-name="${name}" data-created="2026-11-05" data-id="${25 - index}"><a class="media-preview" href="#">${video}<span>${index < 2 ? 'VIDEO' : 'PDF'}</span></a><div class="media-card-body"><p class="media-name">${name}</p></div></article>`;
    }).join('');
    frame = document.createElement('iframe'); frame.title = 'Media browser sandbox';
    frame.style = 'position:absolute;left:-4000px;top:0;width:1440px;height:900px;border:0';
    const ready = new Promise(resolve => { frame.onload = resolve; });
    const observers = `window.testIntersections=[];window.testResizes=[];window.IntersectionObserver=class{constructor(callback){this.callback=callback;this.targets=[];testIntersections.push(this)}observe(target){this.targets.push(target)}unobserve(target){this.targets=this.targets.filter(item=>item!==target)}};window.ResizeObserver=class{constructor(callback){this.callback=callback;testResizes.push(this)}observe(){}};`;
    const dialog = '<button type="button" class="scenario-confirm-delete" data-scenario-id="9" data-scenario-revision="3" data-scenario-name="&lt;b&gt;Cerita&lt;/b&gt;">Hapus</button><dialog id="scenario-delete-dialog"><form><input id="delete-scenario-id"><input id="delete-scenario-revision"><strong id="delete-scenario-name"></strong><button type="button" data-close>Batal</button></form></dialog>';
    frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><base href="${base.href}"><link rel="stylesheet" href="dashboard/dashboard.css?v=20261105-1"><link rel="stylesheet" href="dashboard/consistency.css?v=20261105-1"></head><body><main class="page-content" style="max-width:none;padding:20px"><section class="content panel"><div class="media-tools"><label class="search"><input id="media-search"></label><div class="media-view-actions"><div class="view-toggle"><button type="button" data-media-view="grid">Grid</button><button type="button" data-media-view="list">List</button></div></div></div><div class="media-gallery" id="media-gallery">${cards}</div><span id="media-page-info"></span><button data-media-page="first">First</button><button data-media-page="prev">Previous</button><button id="media-current-page">1</button><button data-media-page="next">Next</button><button data-media-page="last">Last</button></section>${dialog}</main><script>${observers}</script><script src="dashboard/dashboard.js?v=20261105-1"></script></body></html>`;
    document.body.append(frame); await ready;
    const win = frame.contentWindow, doc = frame.contentDocument, gallery = doc.getElementById('media-gallery');
    const visible = () => [...gallery.querySelectorAll('.media-card')].filter(card => !card.hidden);
    const columns = () => win.getComputedStyle(gallery).gridTemplateColumns.trim().split(/\s+/).length;
    check(visible().length === columns() * 2, 'Grid pagination must fill two complete rows at desktop width.');
    doc.querySelector('[data-media-page="next"]').click();
    check(visible().length === columns() * 2 && doc.getElementById('media-current-page').textContent === '2', 'The next grid page must fill the same number of rows.');
    doc.querySelector('[data-media-page="last"]').click();
    check(doc.querySelector('[data-media-page="next"]').disabled, 'The last page must disable forward navigation.');
    doc.querySelector('[data-media-page="first"]').click();
    const input = doc.getElementById('media-search');
    input.value = 'ClipA'; input.dispatchEvent(new win.Event('input', {bubbles:true}));
    check(visible().length === 1 && Math.abs(visible()[0].getBoundingClientRect().width - gallery.clientWidth) <= 1, 'A short filtered grid must expand to fill the available row.');
    const firstVideo = gallery.querySelector('[data-name="ClipA.mp4"] video'), secondVideo = gallery.querySelector('[data-name="ClipB.webm"] video');
    check(!firstVideo.hasAttribute('src') && !secondVideo.hasAttribute('src'), 'Video thumbnail requests must remain lazy until visible.');
    const thumbnails = win.testIntersections.find(observer => observer.targets.includes(firstVideo));
    thumbnails.callback([{target:firstVideo, isIntersecting:true}]);
    const loaded = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('The existing MP4 did not decode a thumbnail within 10 seconds.')), 10000);
      firstVideo.addEventListener('loadeddata', () => { clearTimeout(timeout); resolve(); }, {once:true});
      firstVideo.addEventListener('error', () => { clearTimeout(timeout); reject(new Error('The existing MP4 could not decode.')); }, {once:true});
    });
    await loaded;
    check(firstVideo.classList.contains('is-ready') && firstVideo.videoWidth > 0 && firstVideo.paused, 'An existing MP4 must produce a paused decoded thumbnail.');
    check(firstVideo.muted && !firstVideo.controls && !secondVideo.hasAttribute('src'), 'Thumbnails must stay silent and avoid loading hidden videos.');
    firstVideo.dispatchEvent(new win.Event('error'));
    check(!firstVideo.classList.contains('is-ready') && win.getComputedStyle(firstVideo).opacity === '0', 'An unsupported thumbnail must fall back to its file-type label.');
    input.value = ''; input.dispatchEvent(new win.Event('input', {bubbles:true}));
    doc.querySelector('[data-media-view="list"]').click();
    check(gallery.classList.contains('list-view') && visible().length === 8, 'List view must retain eight-item pagination.');
    doc.querySelector('[data-media-view="grid"]').click();
    check(!gallery.classList.contains('list-view') && visible().length === columns() * 2, 'Returning to grid must restore full-row pagination.');
    frame.style.width = '375px'; doc.documentElement.getBoundingClientRect();
    win.testResizes.forEach(observer => observer.callback([]));
    check(visible().length === columns() * 2 && doc.documentElement.scrollWidth <= win.innerWidth, 'Resizing to mobile must recompute full rows without page overflow.');
    doc.querySelector('.scenario-confirm-delete').click();
    check(doc.getElementById('scenario-delete-dialog').open && doc.getElementById('delete-scenario-id').value === '9' && doc.getElementById('delete-scenario-revision').value === '3', 'Scenario deletion must open confirmation with the expected ID and revision.');
    check(doc.getElementById('delete-scenario-name').textContent === '<b>Cerita</b>' && !doc.getElementById('delete-scenario-name').children.length, 'Scenario titles in confirmations must remain plain text.');
    doc.querySelector('#scenario-delete-dialog [data-close]').click();
    check(!doc.getElementById('scenario-delete-dialog').open, 'Cancel must close confirmation without submitting.');
    result.textContent = `${checks} media browser checks passed. No database writes or form submissions.`;
  } catch (error) {
    result.textContent = `FAILED after ${checks} checks: ${error.message}`;
  } finally { frame?.remove(); run.disabled = false; }
});
