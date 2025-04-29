<?php
// src/api/item_options.php

header('Content-Type: application/json');
require_once '../config.php';
require_once '../Database.php';
require_once 'Response.php'; // 引入通用返回

try {
    $db = Database::get();
    $stmt = $db->query("SELECT option_id, name, price FROM item_options");
    $options = $stmt->fetchAll(PDO::FETCH_ASSOC);

    sendSuccess($options);

} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}
