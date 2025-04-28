<?php
// src/api/order.php

header('Content-Type: application/json');
require_once '../config.php';
require_once '../Database.php';
require_once 'Response.php'; // 引入共通回應

try {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['table_number']) || !is_string($input['table_number'])) {
        sendError('無效的桌號');
    }
    if (!isset($input['items']) || !is_array($input['items']) || empty($input['items'])) {
        sendError('訂單項目無效');
    }

    foreach ($input['items'] as $item) {
        if (!isset($item['id'], $item['qty']) || !is_numeric($item['id']) || !is_numeric($item['qty']) || $item['qty'] <= 0) {
            sendError('每個訂單項目必須有正確的 id 和 qty');
        }
    }

    $db = new Database();
    $conn = $db->getConnection();

    $stmt = $conn->prepare("INSERT INTO orders (table_number, created_at, status) VALUES (?, NOW(), 'received')");
    $stmt->execute([$input['table_number']]);
    $orderId = $conn->lastInsertId();

    $stmtItem = $conn->prepare("INSERT INTO order_details (order_id, item_id, quantity) VALUES (?, ?, ?)");

    foreach ($input['items'] as $item) {
        $stmtItem->execute([$orderId, (int)$item['id'], (int)$item['qty']]);
    }

    sendSuccess(['order_id' => $orderId]);

} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}
