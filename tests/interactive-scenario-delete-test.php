<?php
// Run only on a disposable portofolio_review_* database; source videos are never deleted here.
require_once __DIR__ . '/../dashboard/interactive-store.php';
$database = $argv[1] ?? '';
if (PHP_SAPI !== 'cli' || !str_starts_with($database, 'portofolio_review_')) throw new RuntimeException('Use an isolated portofolio_review_* database.');
$a = new mysqli('localhost', 'root', '', $database);
$b = new mysqli('localhost', 'root', '', $database);
$a->set_charset('utf8mb4'); $b->set_charset('utf8mb4');
$b->query('SET SESSION innodb_lock_wait_timeout=1');
initializeInteractiveDraft($a);
$original = $a->query('SELECT graph,revision,updated_at FROM interactive_video WHERE id=1')->fetch_assoc();
$active = $a->query('SELECT scenario_id FROM interactive_video_settings WHERE id=1')->fetch_assoc()['scenario_id'];
$scenarioIds = []; $mediaId = null; $checks = 0;
function check(bool $condition, string $message): void {
    global $checks;
    if (!$condition) throw new RuntimeException($message);
    $checks++;
}
function rejects(callable $action, string $message): void {
    try { $action(); } catch (InvalidArgumentException $error) { check(true, $message); return; }
    throw new RuntimeException($message);
}
$name = 'scenario_delete_test_' . bin2hex(random_bytes(8)) . '.webm';
$address = 'assets/video/' . $name; $path = __DIR__ . '/../' . $address;
$handle = fopen($path, 'x');
if (!$handle) throw new RuntimeException('Cannot create the isolated media fixture.');
fwrite($handle, 'fixture'); fclose($handle);
try {
    $insert = $a->prepare('INSERT INTO fileBrowser (fileName,fileAddress) VALUES (?,?)');
    $insert->bind_param('ss', $name, $address); $insert->execute(); $mediaId = (int)$a->insert_id;
    $graph = ['title' => 'Delete test', 'startId' => 'a', 'scenes' => [['id' => 'a', 'title' => 'Start', 'mediaId' => $mediaId, 'x' => 80, 'y' => 80, 'choices' => [], 'description' => '']], 'description' => ''];
    $first = createInteractiveScenario($a); $scenarioIds[] = $first;
    $second = createInteractiveScenario($a); $scenarioIds[] = $second;
    check(saveInteractiveDraft($a, $graph, 0, $first) && saveInteractiveDraft($a, $graph, 0, $second), 'Both test scenarios must save independently.');
    setActiveInteractiveScenario($a, $first);
    rejects(static fn() => deleteInteractiveScenario($b, $first, 0), 'A stale delete must not discard newer changes.');
    check(interactiveDraft($a, false, $first)['revision'] === 1 && publicInteractiveScenario($a) !== null, 'A rejected delete must preserve the graph and active selection.');
    rejects(static fn() => deleteInteractiveScenario($b, 2147483647, 0), 'A missing scenario must not be accepted for deletion.');
    $a->begin_transaction(); lockInteractiveSettings($a);
    try { deleteInteractiveScenario($b, $second, 1); throw new RuntimeException('Delete bypassed the shared lock.'); }
    catch (mysqli_sql_exception $error) { if ($error->getCode() !== 1205) throw $error; check(true, 'Delete must wait for the shared settings lock.'); }
    $a->commit();
    deleteInteractiveScenario($a, $second, 1);
    rejects(static fn() => interactiveDraft($b, false, $second), 'A confirmed deletion must remove its graph.');
    check((int)$a->query('SELECT scenario_id FROM interactive_video_settings WHERE id=1')->fetch_assoc()['scenario_id'] === $first, 'Deleting an inactive scenario must preserve another active scenario.');
    deleteInteractiveScenario($a, $first, 1);
    check(publicInteractiveScenario($b) === null, 'Deleting the active scenario must hide the public story.');
    check(is_file($path) && (int)$a->query('SELECT COUNT(*) AS total FROM fileBrowser WHERE id=' . $mediaId)->fetch_assoc()['total'] === 1, 'Scenario deletion must retain both media rows and physical source files.');
    initializeInteractiveDraft($a);
    rejects(static fn() => saveInteractiveDraft($b, $graph, 1, $first), 'An old editor must not recreate a deleted scenario by saving.');
    $conn = $a; $scenarioId = $first;
    ob_start(); require __DIR__ . '/../dashboard/interactive.php'; $missingEditor = ob_get_clean();
    check(str_contains($missingEditor, 'Skenario tidak ditemukan') && !str_contains($missingEditor, 'id="iv-data"'), 'Opening a deleted scenario must return a recoverable message instead of an editor crash.');

    if (!$original) $a->query('INSERT INTO interactive_video (id,graph) VALUES (1,\'{"title":"Fixture","startId":null,"scenes":[]}\')');
    deleteInteractiveScenario($a, 1, $original ? (int)$original['revision'] : 0);
    initializeInteractiveDraft($a);
    check((int)$a->query('SELECT COUNT(*) AS total FROM interactive_video WHERE id=1')->fetch_assoc()['total'] === 0, 'Initialization must not resurrect deleted scenario 1.');
    $third = createInteractiveScenario($a); $scenarioIds[] = $third;
    check($third > 1 && saveInteractiveDraft($a, $graph, 0, $third), 'Creating and saving must still work without scenario 1.');
    setActiveInteractiveScenario($a, $third);
    check(publicInteractiveScenario($a)['graph']['title'] === $graph['title'], 'Activation must work without scenario 1.');
    check(deleteInteractiveMedia($b, $mediaId) === 'inuse' && is_file($path), 'Media protection must still work without scenario 1.');
    deleteInteractiveScenario($a, $third, 1);
    check(publicInteractiveScenario($a) === null, 'Deletion must remain usable after removing the former lock-anchor scenario.');
} finally {
    $a->rollback(); $b->rollback();
    foreach ($scenarioIds as $id) $a->query('DELETE FROM interactive_video WHERE id=' . $id);
    if ($original) {
        $restore = $a->prepare('INSERT INTO interactive_video (id,graph,revision,updated_at) VALUES (1,?,?,?) ON DUPLICATE KEY UPDATE graph=VALUES(graph),revision=VALUES(revision),updated_at=VALUES(updated_at)');
        $restore->bind_param('sis', $original['graph'], $original['revision'], $original['updated_at']); $restore->execute();
    } else $a->query('DELETE FROM interactive_video WHERE id=1');
    $restore = $a->prepare('UPDATE interactive_video_settings SET scenario_id=? WHERE id=1');
    $restore->bind_param('i', $active); $restore->execute();
    if ($mediaId !== null) $a->query('DELETE FROM fileBrowser WHERE id=' . $mediaId);
    if (is_file($path)) unlink($path);
}
echo "$checks scenario deletion checks passed.\n";
