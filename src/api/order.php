<?php
// C:\xampp\htdocs\project\src\api\order.php

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../Database.php';

$data  = json_decode(file_get_contents('php://input'), true);
$table = isset($data['table_number']) ? trim($data['table_number']) : '';
$items = isset($data['items'])        ? $data['items']                 : [];

if ($table === '' || !is_array($items) || count($items) === 0) {
    http_response_code(400);
    exit(json_encode([
        'error' => '缺少 table_number 或 items'
    ], JSON_UNESCAPED_UNICODE));
}

$pdo = Database::get();

try {
    $pdo->beginTransaction();

    // 插入 orders 表
    $stmt = $pdo->prepare(
        "INSERT INTO orders (table_number) VALUES (?)"
    );
    $stmt->execute([$table]);
    $orderId = $pdo->lastInsertId();

    // 插入 order_details 表
    $detailStmt = $pdo->prepare(
        "INSERT INTO order_details (order_id, menu_item_id, quantity)
         VALUES (?, ?, ?)"
    );
    foreach ($items as $it) {
        $menuId = intval($it['id']);
        $qty    = intval($it['qty']);
        if ($menuId > 0 && $qty > 0) {
            $detailStmt->execute([$orderId, $menuId, $qty]);
        }
    }

    $pdo->commit();

    echo json_encode([
        'order_id' => $orderId
    ], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        'error'   => '创建订单失败',
        'details' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
