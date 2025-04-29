<?php
require_once __DIR__ . '/../Database.php';

header('Content-Type: application/json');

try {
    $pdo = Database::get();

    $orderId = $_GET['order_id'] ?? null;
    if (!$orderId) {
        throw new Exception("缺少 order_id");
    }

    // 查詢訂單主資訊
    $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
    $stmt->execute([$orderId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        throw new Exception("找不到此訂單");
    }

    // 查詢訂單明細
    $stmt = $pdo->prepare("SELECT * FROM order_details WHERE order_id = ?");
    $stmt->execute([$orderId]);
    $details = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'order' => $order,
        'details' => $details
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => '讀取失敗：' . $e->getMessage()
    ]);
}
