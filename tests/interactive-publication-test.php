<?php
// Run only against a disposable portofolio_review_* database.
require_once __DIR__ . '/../dashboard/interactive-store.php';
$database = $argv[1] ?? '';
if (PHP_SAPI !== 'cli' || !str_starts_with($database, 'portofolio_review_')) throw new RuntimeException('Use an isolated portofolio_review_* database.');
$conn = new mysqli('localhost', 'root', '', $database);
$conn->set_charset('utf8mb4');
initializeInteractiveDraft($conn);
$original = $conn->query('SELECT scenario_id FROM interactive_video_settings WHERE id=1')->fetch_assoc()['scenario_id'];
$checks = 0;
function check(bool $condition, string $message): void {
    global $checks;
    if (!$condition) throw new RuntimeException($message);
    $checks++;
}
$scenarioIds = $mediaIds = [];
$name = 'publication_test_' . bin2hex(random_bytes(8)) . '.webm';
$address = 'assets/video/' . $name;
$path = __DIR__ . '/../' . $address;
$handle = fopen($path, 'x');
if (!$handle) throw new RuntimeException('Cannot create isolated media fixture.');
fwrite($handle, 'test fixture'); fclose($handle);
try {
    setActiveInteractiveScenario($conn, null);
    check(publicInteractiveScenario($conn) === null, 'Disabling publication must hide the public player.');
    $insert = $conn->prepare('INSERT INTO fileBrowser (fileName,fileAddress) VALUES (?,?)');
    for ($i = 0; $i < 2; $i++) {
        $insert->bind_param('ss', $name, $address); $insert->execute(); $mediaIds[] = (int)$conn->insert_id;
    }
    $first = createInteractiveScenario($conn); $scenarioIds[] = $first;
    $second = createInteractiveScenario($conn); $scenarioIds[] = $second;
    $empty = createInteractiveScenario($conn); $scenarioIds[] = $empty;
    $graph = ['title' => 'Cerita publik', 'startId' => 'a', 'scenes' => [
        ['id' => 'a', 'title' => 'Pembuka', 'mediaId' => $mediaIds[0], 'x' => 80, 'y' => 80, 'choices' => [['label' => 'Lanjutkan', 'target' => 'b', 'timeSec' => 3]], 'description' => "Apa pilihanmu?\n<script>alert(1)</script>"],
        ['id' => 'b', 'title' => 'Penutup', 'mediaId' => null, 'x' => 400, 'y' => 80, 'choices' => [], 'description' => ''],
    ], 'description' => "Deskripsi publik\n<script>tetap teks</script>"];
    check(saveInteractiveDraft($conn, $graph, 0, $first), 'A public candidate must save.');
    setActiveInteractiveScenario($conn, $first);
    $data = publicInteractiveScenario($conn);
    check($data['graph']['title'] === $graph['title'], 'The active scenario must be readable publicly.');
    check($data['graph']['description'] === $graph['description'], 'The saved scenario description must appear in public playback data.');
    check($data['graph']['scenes'][0]['description'] === $graph['scenes'][0]['description'], 'Questions must survive publication as plain text.');
    check($data['media'] === [['id' => $mediaIds[0], 'fileAddress' => $address]], 'Public data must expose only referenced media and playback fields.');
    check(!isset($data['revision'], $data['token'], $data['graph']['scenes'][0]['x'], $data['graph']['scenes'][0]['y']), 'Public data must not expose admin metadata or canvas coordinates.');
    check(interactiveDraft($conn, false, $first)['revision'] === 1, 'Activation must not alter the draft revision.');
    $encoded = json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR);
    check(!str_contains($encoded, '</script>'), 'Embedded publication JSON must not break out of its script tag.');
    $graph['title'] = 'Cerita lain';
    check(saveInteractiveDraft($conn, $graph, 0, $second), 'Another scenario must save independently.');
    setActiveInteractiveScenario($conn, $second);
    check(publicInteractiveScenario($conn)['graph']['title'] === 'Cerita lain', 'Switching active scenarios must replace public content.');
    foreach ([$empty, 2147483647] as $invalidId) {
        try { setActiveInteractiveScenario($conn, $invalidId); throw new RuntimeException('Invalid scenario was activated.'); }
        catch (InvalidArgumentException $error) { check(true, 'Empty/missing scenarios must be rejected.'); }
        check(publicInteractiveScenario($conn)['graph']['title'] === 'Cerita lain', 'Failed activation must retain the previous selection.');
    }
    $graph['title'] = 'Perubahan tersimpan';
    $graph['description'] = 'Deskripsi skenario diperbarui.';
    check(saveInteractiveDraft($conn, $graph, 1, $second), 'An active scenario must remain editable.');
    check(publicInteractiveScenario($conn)['graph']['title'] === 'Perubahan tersimpan', 'Saved edits to the active draft must appear publicly.');
    check(publicInteractiveScenario($conn)['graph']['description'] === $graph['description'], 'Editing the active description must update public data.');
    $conn->query('UPDATE interactive_video SET graph=\'{"title":"Empty","startId":null,"scenes":[]}\' WHERE id=' . $second);
    check(publicInteractiveScenario($conn) === null, 'An emptied active draft must not render a broken section.');
    setActiveInteractiveScenario($conn, $first);
    check(unlink($path), 'The isolated media fixture must be removable.');
    check(publicInteractiveScenario($conn) === null, 'Unavailable media must not leak unsafe or broken public data.');
    setActiveInteractiveScenario($conn, null);
    check(publicInteractiveScenario($conn) === null, 'Disabling must work even when active media is unavailable.');
    $interactivePublic = true;
    ob_start(); require __DIR__ . '/../dashboard/interactive-player.php'; $publicMarkup = ob_get_clean();
    unset($interactivePublic);
    check(!str_contains($publicMarkup, 'iv-restart') && !str_contains($publicMarkup, 'iv-player-scene'), 'The landing template must omit restart and scene-name elements.');
    ob_start(); require __DIR__ . '/../dashboard/interactive-player.php'; $previewMarkup = ob_get_clean();
    check(str_contains($previewMarkup, 'iv-restart') && str_contains($previewMarkup, 'iv-player-scene'), 'Admin preview must retain its restart and scene label.');
} finally {
    $conn->rollback();
    $restore = $conn->prepare('UPDATE interactive_video_settings SET scenario_id=? WHERE id=1');
    $restore->bind_param('i', $original); $restore->execute();
    foreach ($scenarioIds as $id) $conn->query('DELETE FROM interactive_video WHERE id=' . $id);
    foreach ($mediaIds as $id) $conn->query('DELETE FROM fileBrowser WHERE id=' . $id);
    if (is_file($path)) unlink($path);
}
echo "$checks publication checks passed.\n";
