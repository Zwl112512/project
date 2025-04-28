<?php
// C:\xampp\htdocs\project\src\api\menu.php

header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../Database.php';

try {
    $pdo   = Database::get();
    $stmt  = $pdo->query(
        "SELECT id, name, description, price 
           FROM menu_items 
          ORDER BY id"
    );
    $items = $stmt->fetchAll();  // 默认已经是关联数组

    // 第二个参数用来保证中文不被转义
    echo json_encode($items, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error'   => '无法获取菜单数据',
        'details' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
