<div class="iv-player-stage">
  <video id="iv-player" controls controlslist="nofullscreen" playsinline preload="metadata"></video>
  <button type="button" id="iv-player-pause" aria-label="Jeda video" aria-controls="iv-player" title="Klik untuk menjeda video" hidden></button>
  <div id="iv-player-choices" role="group" aria-label="Pilihan jalan cerita"></div>
  <button type="button" id="iv-player-toggle" aria-label="Putar video" aria-controls="iv-player" hidden><svg class="iv-play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg><svg class="iv-pause-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button>
</div>
<p id="iv-player-message" role="status"></p>
<?php if (empty($interactivePublic)): ?><div class="iv-preview-bottom"><span id="iv-player-scene"></span><button type="button" class="iv-button" id="iv-restart">Ulang dari awal</button></div><?php endif ?>
