<?php
// src/api/menu.php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../Database.php';

try {
    $pdo  = Database::get();
    $stmt = $pdo->query("
      SELECT id, name, description, price, image_path, category
        FROM menu_items
       ORDER BY category, id
    ");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 按 category 分组
    $grouped = [];
    foreach ($rows as $r) {
        $cat = $r['category'];
        unset($r['category']);
        $grouped[$cat][] = $r;
    }

    echo json_encode($grouped, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error'   => '无法获取菜单数据',
        'details' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
