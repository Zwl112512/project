<?php
// src/api/item_options.php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../Database.php';

try {
    $id  = isset($_GET['id']) ? intval($_GET['id']) : 0;
    $pdo = Database::get();

    // 1) 读菜品基础信息，检查 has_options
    $stmt = $pdo->prepare(
      "SELECT id, name, price, has_options 
         FROM menu_items 
        WHERE id = ?"
    );
    $stmt->execute([$id]);
    $item = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$item) throw new Exception('菜品不存在');

    $opts = [];
    if ($item['has_options']) {
      // 2) 读它的所有选项，并按 group 分组
      $stmt2 = $pdo->prepare(
        "SELECT `group`, name, price_delta
           FROM item_options
          WHERE menu_item_id = ?
          ORDER BY `group`, id"
      );
      $stmt2->execute([$id]);
      $rows = $stmt2->fetchAll(PDO::FETCH_ASSOC);
      foreach ($rows as $r) {
        $g = $r['group'];
        unset($r['group']);
        $opts[$g][] = $r;
      }
    }

    echo json_encode([
      'item'    => $item,
      'options' => $opts
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error'=>$e->getMessage()], JSON_UNESCAPED_UNICODE);
}
