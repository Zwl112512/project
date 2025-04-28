<?php
// C:\xampp\htdocs\project\src\Database.php

class Database {
    /**
     * @var PDO|null
     */
    private static $pdo = null;

    /**
     * 获取单例 PDO 实例
     *
     * @return PDO
     */
    public static function get() {
        if (self::$pdo !== null) {
            return self::$pdo;
        }

        $cfg = require __DIR__ . '/config.php';
        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            $cfg['db_host'],
            $cfg['db_name'],
            $cfg['charset']
        );

        self::$pdo = new PDO($dsn, $cfg['db_user'], $cfg['db_pass'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);

        return self::$pdo;
    }
}
