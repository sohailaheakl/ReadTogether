<?php
// =====================================================
// db.php  -  shared by all PHP files
// 1) starts the session   2) connects to MySQL   3) helper functions
// =====================================================

session_start();

// ---- Change these 4 lines if your MySQL settings are different ----
$DB_HOST = "localhost";
$DB_NAME = "readtogether";
$DB_USER = "root";
$DB_PASS = "";          // XAMPP default is an empty password
// -------------------------------------------------------------------

// Connect to the database. Returns the connection, or null if it fails.
function getConnection() {
    global $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;
    try {
        $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    } catch (PDOException $e) {
        return null;
    }
}

// Same as getConnection, but stops with an error answer if it fails.
function connectOrStop() {
    $pdo = getConnection();
    if ($pdo == null) {
        sendJson(array("success" => false, "code" => "db_error"), 500);
    }
    return $pdo;
}

// Send a JSON answer to the browser and stop the script.
function sendJson($data, $statusCode = 200) {
    http_response_code($statusCode);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($data);
    exit;
}

// Read one POST value, remove spaces from both sides.
function postValue($name) {
    if (isset($_POST[$name]) && is_string($_POST[$name])) {
        return trim($_POST[$name]);
    }
    return "";
}

// Remember that the user is on the site right now (shows the green "online" dot).
function touchUser($pdo, $userId) {
    if ($userId > 0) {
        $pdo->prepare("UPDATE users SET last_seen = NOW() WHERE id = ?")->execute(array($userId));
    }
}

// The page needs a logged-in user. Returns the user id, or stops with 401.
function requireLogin() {
    if (!isset($_SESSION["userId"])) {
        sendJson(array("success" => false, "needLogin" => true, "code" => "need_login"), 401);
    }
    return (int) $_SESSION["userId"];
}

// Only POST requests are allowed.
function requirePost() {
    if ($_SERVER["REQUEST_METHOD"] != "POST") {
        sendJson(array("success" => false, "code" => "post_only"), 405);
    }
}

// ---- Validation rules (same patterns as js/validation.js) ----
$RULES = array(
    "fullName" => "/^[A-Za-z ]{3,60}$/",
    "username" => "/^[A-Za-z][A-Za-z0-9_]{3,19}$/",
    "email"    => "/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/",
    "password" => "/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/",
    "phone"    => "/^\+?[0-9]{10,15}$/"
);

// Genres that are allowed for "favorite genre"
$GENRES = array("", "Fiction", "Self-Help", "Dystopian", "History", "Fantasy", "Technology", "Romance", "Science Fiction", "Psychology", "Classic");
?>
