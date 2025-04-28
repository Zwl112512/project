<?php
// src/api/menu.php

header('Content-Type: application/json');
require_once '../config.php';
require_once '../Database.php';
require_once 'Response.php'; // ⭐ 加上這行，引入共通回應

try {
    $db = new Database();
    $conn = $db->getConnection();

    $stmt = $conn->query("SELECT item_id, name, price, description, image_path, category FROM menu_items");
    $menuItems = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 整理成分類格式
    $menuByCategory = [];
    foreach ($menuItems as $item) {
        $category = $item['category'] ?? '未分類';
        if (!isset($menuByCategory[$category])) {
            $menuByCategory[$category] = [];
        }
        $menuByCategory[$category][] = [
            'id' => (int)$item['item_id'],
            'name' => $item['name'],
            'price' => (float)$item['price'],
            'description' => $item['description'],
            'image_path' => $item['image_path']
        ];
    }

    sendSuccess($menuByCategory); // ⭐ 成功回應

} catch (Exception $e) {
    sendError($e->getMessage(), 500); // ⭐ 出錯回應
}
