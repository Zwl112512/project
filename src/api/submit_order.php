<?php
require_once __DIR__ . '/../Database.php';
date_default_timezone_set('Asia/Shanghai'); 
header('Content-Type: application/json');

try {
    $pdo = Database::get();
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!isset($data['cart']) || !is_array($data['cart']) || count($data['cart']) === 0) {
        throw new Exception('資料無效或購物車為空');
    }

    $cart = $data['cart'];
    $tableNumber = $data['table_number'] ?? null;
    $note = $data['note'] ?? null;
    $now = date('Y-m-d H:i:s');
    $status = 'received';
    $hasDrinkOffer = 0;

    $pdo->beginTransaction();

    // 插入 orders 資料
// 檢查是否已有此桌的未完成訂單
$stmt = $pdo->prepare("
    SELECT id FROM orders 
    WHERE table_number = ? AND status = 'received' 
    ORDER BY created_at DESC LIMIT 1
");
$stmt->execute([$tableNumber]);
$existingOrder = $stmt->fetch();

if ($existingOrder) {
    $orderId = $existingOrder['id'];
} else {
    // 沒有的話才建立新訂單
    $stmt = $pdo->prepare("
        INSERT INTO orders (table_number, status, created_at, updated_at, has_drink_offer, note)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$tableNumber, $status, $now, $now, $hasDrinkOffer, $note]);
    $orderId = $pdo->lastInsertId();
}


    // 插入 order_details 資料
    $stmt = $pdo->prepare("
        INSERT INTO order_details (
            order_id, menu_item_id, quantity, item_name,
            unit_price, addon_price, total_price, options, type
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($cart as $item) {
        $menuItemId = $item['id'];
        $itemName = $item['name'];
        $unitPrice = floatval($item['price']);
        $quantity = $item['quantity'] ?? 1;

        $base = $item['base'] ?? null;
        $texture = $item['texture'] ?? null;
        $addons = $item['addons'] ?? [];
        $drink = $item['drink'] ?? null;

        // 計算加價部分
        $addonTotal = 0;
        if ($base) $addonTotal += $base['price'] ?? 0;
        if ($drink) $addonTotal += $drink['price'] ?? 0;
        foreach ($addons as $addon) {
            $addonTotal += ($addon['price'] ?? 0) * ($addon['qty'] ?? 1);
        }

        $totalPrice = $unitPrice + $addonTotal;

        // 儲存為 JSON 格式
        $options = json_encode([
            'base' => $base,
            'texture' => $texture,
            'addons' => $addons,
            'drink' => $drink
        ], JSON_UNESCAPED_UNICODE);

        // 根據類型分類
        $type = $item['type'] ?? 'food';

        $stmt->execute([
            $orderId,
            $menuItemId,
            $quantity,
            $itemName,
            $unitPrice,
            $addonTotal,
            $totalPrice,
            $options,
            $type
        ]);
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => '訂單成功送出！',
        'order_id' => $orderId
    ]);
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    echo json_encode([
        'success' => false,
        'message' => '下單失敗：' . $e->getMessage()
    ]);
}
