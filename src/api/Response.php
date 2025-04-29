<?php
// src/api/Response.php

function sendSuccess($data = []) {
    // 设置 JSON 响应头
    header('Content-Type: application/json; charset=utf-8');
    // 可选：直接输出中文而非 Unicode 转义
    echo json_encode(
        [
            'success' => true,
            'data' => $data
        ],
        JSON_UNESCAPED_UNICODE // 禁用 Unicode 转义
    );
    exit;
}

function sendError($message = '未知錯誤', $code = 500) {
    // 设置 HTTP 状态码和 JSON 响应头
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    // 错误信息标准化
    echo json_encode(
        [
            'success' => false,
            'error' => $message
        ],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}
?>