<?php
// src/api/status.php

header('Content-Type: application/json');
require_once '../config.php';
require_once '../Database.php';
require_once 'Response.php'; // ⭐ 加上這行，載入共通回應函式

try {
    if (!isset($_GET['id']) || !is_numeric($_GET['id'])) {
        sendError('無效的訂單ID');
    }
    $orderId = (int)$_GET['id'];

    $db = new Database();
    $conn = $db->getConnection();

    $stmt = $conn->prepare("SELECT status FROM orders WHERE order_id = ?");
    $stmt->execute([$orderId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($row) {
        sendSuccess(['status' => $row['status']]);
    } else {
        sendError('找不到該訂單');
    }

} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}
