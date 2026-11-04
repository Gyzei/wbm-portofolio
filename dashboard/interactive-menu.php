<?php
require_once __DIR__ . '/interactive-store.php';
initializeInteractiveDraft($conn);
$scenarios = $conn->query('SELECT id,graph,updated_at FROM interactive_video ORDER BY id DESC')->fetch_all(MYSQLI_ASSOC);
$activeScenarioId = (int)($conn->query('SELECT scenario_id FROM interactive_video_settings WHERE id=1')->fetch_assoc()['scenario_id'] ?? 0);
?>
<section class="content panel projects-panel" aria-labelledby="iv-scenarios-title">
  <div class="section-head">
    <div><h2 id="iv-scenarios-title">Scenario Library</h2><p>Kelola cerita dan susun alur video interaktif.</p></div>
    <form method="post"><input type="hidden" name="action" value="create_scenario"><input type="hidden" name="csrf_token" value="<?= e($_SESSION['settings_token']) ?>"><button class="primary primary-action" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Tambah skenario</button></form>
  </div>
  <div class="stats"><div><span>Total skenario</span><strong><?= count($scenarios) ?></strong></div></div>
  <form method="post" class="iv-publication" aria-labelledby="iv-publication-title">
    <input type="hidden" name="action" value="active_scenario"><input type="hidden" name="csrf_token" value="<?= e($_SESSION['settings_token']) ?>">
    <div><h3 id="iv-publication-title">Skenario di halaman utama</h3><p id="iv-publication-help">Tampil tepat di bawah Highlights. Perubahan draft yang disimpan pada skenario aktif juga tampil untuk pengunjung.</p></div>
    <label class="iv-field" for="iv-active-scenario">Skenario aktif<select name="active_scenario" id="iv-active-scenario" aria-describedby="iv-publication-help"><option value="0">Tidak ditampilkan</option><?php foreach ($scenarios as $scenario): $item = json_decode($scenario['graph'], true, 512, JSON_THROW_ON_ERROR); ?><option value="<?= (int)$scenario['id'] ?>" <?= $activeScenarioId === (int)$scenario['id'] ? 'selected' : '' ?> <?= !$item['scenes'] ? 'disabled' : '' ?>><?= e($item['title']) ?><?= !$item['scenes'] ? ' — belum ada scene' : '' ?></option><?php endforeach ?></select></label>
    <button type="submit" class="iv-button iv-primary">Simpan skenario aktif</button>
  </form>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Skenario</th><th>Scene</th><th>Terakhir diperbarui</th><th class="actions-column"></th></tr></thead>
    <tbody><?php foreach ($scenarios as $scenario): $graph = json_decode($scenario['graph'], true, 512, JSON_THROW_ON_ERROR); ?><tr>
      <td><div class="product"><i class="product-icon" aria-hidden="true">▶</i><span><strong><?= e($graph['title']) ?></strong><small><?= $activeScenarioId === (int)$scenario['id'] ? 'Aktif di halaman utama' : 'Draft skenario' ?></small></span></div></td>
      <td><?= count($graph['scenes']) ?> scene</td>
      <td><?= e(date('d M Y', strtotime($scenario['updated_at']))) ?></td>
      <td class="actions-column"><a class="iv-button" href="admin.php?page=interactive&amp;scenario=<?= (int)$scenario['id'] ?>" aria-label="Buka editor <?= e($graph['title']) ?>">Buka editor →</a></td>
    </tr><?php endforeach ?></tbody>
  </table></div>
</section>
