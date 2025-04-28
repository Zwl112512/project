<?php
// C:\xampp\htdocs\project\src\api\status.php

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../Database.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
if ($id <= 0) {
    http_response_code(400);
    exit(json_encode([
        'error' => '缺少或无效的订单ID'
    ], JSON_UNESCAPED_UNICODE));
}

try {
    $pdo = Database::get();
    $stmt = $pdo->prepare(
        "SELECT status 
           FROM orders 
          WHERE id = ?"
    );
    $stmt->execute([$id]);
    $status = $stmt->fetchColumn();

    echo json_encode([
        'order_id' => $id,
        'status'   => $status ?: 'not found'
    ], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error'   => '查询订单状态失败',
        'details' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
