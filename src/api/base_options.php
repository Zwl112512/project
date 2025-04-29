<?php
// src/api/base_options.php
header('Content-Type: application/json');

require_once '../config.php';
require_once '../Database.php';
require_once 'Response.php'; // 統一回應格式

try {
    // 粉麵 + 飯的選擇
    $noodle_types = [
        ['id' => 1, 'name' => '細麵', 'type' => '麵類', 'extra_price' => 0],
        ['id' => 2, 'name' => '粗麵', 'type' => '麵類', 'extra_price' => 0],
        ['id' => 3, 'name' => '河粉', 'type' => '麵類', 'extra_price' => 0],
        ['id' => 4, 'name' => '米粉', 'type' => '麵類', 'extra_price' => 0],
        ['id' => 5, 'name' => '米線', 'type' => '麵類', 'extra_price' => 0],
        ['id' => 6, 'name' => '撈麵', 'type' => '麵類', 'extra_price' => 9],
        ['id' => 7, 'name' => '撈粗麵', 'type' => '麵類', 'extra_price' => 9],
        ['id' => 8, 'name' => '撈河粉', 'type' => '麵類', 'extra_price' => 9],
        ['id' => 9, 'name' => '撈米粉', 'type' => '麵類', 'extra_price' => 9],
        ['id' => 10, 'name' => '撈米線', 'type' => '麵類', 'extra_price' => 0],
        ['id' => 11, 'name' => '正常飯', 'type' => '飯類', 'extra_price' => 0],
        ['id' => 12, 'name' => '少飯', 'type' => '飯類', 'extra_price' => 0],
        ['id' => 13, 'name' => '多飯', 'type' => '飯類', 'extra_price' => 0],
    ];

    // 粉麵硬度
    $noodle_hardness = [
        ['id' => 1, 'name' => '正常', 'extra_price' => 0],
        ['id' => 2, 'name' => '偏軟', 'extra_price' => 0],
        ['id' => 3, 'name' => '偏硬', 'extra_price' => 0],
    ];

    // 成功回傳
    sendSuccess([
        'noodle_types' => $noodle_types,
        'noodle_hardness' => $noodle_hardness
    ]);

} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}
?>
