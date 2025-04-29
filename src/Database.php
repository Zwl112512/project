<?php
// src/Database.php

class Database {
    /**
     * PDO 連接實例
     * @var PDO|null
     */
    private static ?PDO $pdo = null;
    

    /**
     * 取得PDO連接
     * @return PDO
     * @throws Exception
     */
    public static function get(): PDO
    {
        if (self::$pdo !== null) {
            return self::$pdo;
        }

        // 載入資料庫設定
        $cfgFile = __DIR__ . '/config.php'; // 注意位置
        if (!file_exists($cfgFile)) {
            throw new Exception('找不到資料庫設定檔 config.php');
        }

        $cfg = require $cfgFile;

        if (!isset($cfg['db_host'], $cfg['db_name'], $cfg['db_user'], $cfg['db_pass'], $cfg['charset'])) {
            throw new Exception('資料庫設定資訊不完整');
        }

        // 建立PDO連線
        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            $cfg['db_host'],
            $cfg['db_name'],
            $cfg['charset']
        );

        try {
            self::$pdo = new PDO(
                "mysql:host=" . $cfg['db_host'] . ";dbname=" . $cfg['db_name'] . ";charset=" . $cfg['charset'],
                $cfg['db_user'],
                $cfg['db_pass'],
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );
        } catch (PDOException $e) {
            die('資料庫連接失敗：' . $e->getMessage());
        }
        

        return self::$pdo;
    }

    /**
     * 關閉PDO連線（可選）
     */
    public static function close(): void
    {
        self::$pdo = null;
    }
}
?>
