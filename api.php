<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$host = 'localhost';
$dbname = 'jewelry';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die(json_encode(['success' => false, 'error' => 'Ошибка БД: ' . $e->getMessage()]));
}

$action = $_GET['action'] ?? $_POST['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true);
if ($input) {
    $_REQUEST = array_merge($_REQUEST, $input);
}

function jsonResponse($data) {
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

switch ($action) {
    
    case 'get-products':
        $sort = $_GET['sort'] ?? 'default';
        $category = $_GET['category'] ?? 'all';
        $material = $_GET['material'] ?? 'all';
        $priceMin = isset($_GET['price_min']) ? (int)$_GET['price_min'] : 0;
        $priceMax = isset($_GET['price_max']) ? (int)$_GET['price_max'] : 9999999;
        
        $sql = "SELECT * FROM products WHERE 1=1";
        $params = [];
        
        if ($category !== 'all') {
            $sql .= " AND category = ?";
            $params[] = $category;
        }
        if ($material !== 'all') {
            $sql .= " AND material = ?";
            $params[] = $material;
        }
        $sql .= " AND price >= ? AND price <= ?";
        $params[] = $priceMin;
        $params[] = $priceMax;
        
        switch ($sort) {
            case 'price_asc': $sql .= " ORDER BY price ASC"; break;
            case 'price_desc': $sql .= " ORDER BY price DESC"; break;
            case 'name_asc': $sql .= " ORDER BY name ASC"; break;
            case 'name_desc': $sql .= " ORDER BY name DESC"; break;
            default: $sql .= " ORDER BY created_at DESC";
        }
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        jsonResponse($stmt->fetchAll());
        break;
    
        case 'get-product':
            // Читаем из POST (тело запроса)
            $input = json_decode(file_get_contents('php://input'), true);
            $id = (int)($input['id'] ?? 0);
            
            // Если не нашли, пробуем из GET
            if ($id == 0) {
                $id = (int)($_GET['id'] ?? 0);
            }
            
            if ($id > 0) {
                $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
                $stmt->execute([$id]);
                jsonResponse($stmt->fetch());
            }
            jsonResponse(null);
            break;
    
    case 'register':
        $email = $_REQUEST['email'] ?? '';
        $password = $_REQUEST['password'] ?? '';
        $full_name = $_REQUEST['full_name'] ?? '';
        $phone = $_REQUEST['phone'] ?? '';
        
        if (!$email || !$password || !$full_name || !$phone) {
            jsonResponse(['success' => false, 'error' => 'Заполните все поля']);
        }
        
        $check = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$email]);
        if ($check->fetch()) {
            jsonResponse(['success' => false, 'error' => 'Пользователь уже существует']);
        }
        
        $password_hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("INSERT INTO users (email, password_hash, full_name, phone, bonus) VALUES (?, ?, ?, ?, 0)");
        $stmt->execute([$email, $password_hash, $full_name, $phone]);
        jsonResponse(['success' => true]);
        break;
    
    case 'login':
        $email = $_REQUEST['email'] ?? '';
        $password = $_REQUEST['password'] ?? '';
        
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user && password_verify($password, $user['password_hash'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['full_name'];
            jsonResponse(['success' => true, 'user' => ['id' => $user['id'], 'name' => $user['full_name'], 'bonus' => $user['bonus']]]);
        } else {
            jsonResponse(['success' => false, 'error' => 'Неверный email или пароль']);
        }
        break;
    
    case 'logout':
        session_destroy();
        jsonResponse(['success' => true]);
        break;
    
    case 'get-user':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false, 'error' => 'Не авторизован']);
        }
        $stmt = $pdo->prepare("SELECT id, email, full_name, phone, bonus FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        jsonResponse(['success' => true, 'user' => $stmt->fetch()]);
        break;
    
    case 'update-profile':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false, 'error' => 'Не авторизован']);
        }
        $full_name = $_REQUEST['full_name'] ?? '';
        $phone = $_REQUEST['phone'] ?? '';
        $stmt = $pdo->prepare("UPDATE users SET full_name = ?, phone = ? WHERE id = ?");
        $stmt->execute([$full_name, $phone, $_SESSION['user_id']]);
        $_SESSION['user_name'] = $full_name;
        jsonResponse(['success' => true]);
        break;
    
    case 'add-to-cart':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false, 'error' => 'Войдите в аккаунт']);
        }
        $product_id = (int)($_REQUEST['product_id'] ?? 0);
        $check = $pdo->prepare("SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?");
        $check->execute([$_SESSION['user_id'], $product_id]);
        $existing = $check->fetch();
        if ($existing) {
            $stmt = $pdo->prepare("UPDATE cart SET quantity = quantity + 1 WHERE id = ?");
            $stmt->execute([$existing['id']]);
        } else {
            $stmt = $pdo->prepare("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, 1)");
            $stmt->execute([$_SESSION['user_id'], $product_id]);
        }
        jsonResponse(['success' => true]);
        break;
    
    case 'get-cart':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false, 'cart' => []]);
        }
        $stmt = $pdo->prepare("
            SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image_url 
            FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?
        ");
        $stmt->execute([$_SESSION['user_id']]);
        $cart = $stmt->fetchAll();
        $total = 0;
        foreach ($cart as $item) {
            $total += $item['price'] * $item['quantity'];
        }
        jsonResponse(['success' => true, 'cart' => $cart, 'total' => $total]);
        break;
    
    case 'update-cart':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false]);
        }
        $cart_id = (int)($_REQUEST['cart_id'] ?? 0);
        $quantity = (int)($_REQUEST['quantity'] ?? 1);
        $stmt = $pdo->prepare("UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?");
        $stmt->execute([$quantity, $cart_id, $_SESSION['user_id']]);
        jsonResponse(['success' => true]);
        break;
    
    case 'remove-from-cart':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false]);
        }
        $cart_id = (int)($_REQUEST['cart_id'] ?? 0);
        $stmt = $pdo->prepare("DELETE FROM cart WHERE id = ? AND user_id = ?");
        $stmt->execute([$cart_id, $_SESSION['user_id']]);
        jsonResponse(['success' => true]);
        break;
    
    case 'create-order':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false, 'error' => 'Войдите в аккаунт']);
        }
        $pickup_address = $_REQUEST['pickup_address'] ?? '';
        if (!$pickup_address) {
            jsonResponse(['success' => false, 'error' => 'Выберите адрес самовывоза']);
        }
        
        $cartStmt = $pdo->prepare("
            SELECT c.product_id, c.quantity, p.price 
            FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?
        ");
        $cartStmt->execute([$_SESSION['user_id']]);
        $cart = $cartStmt->fetchAll();
        
        if (empty($cart)) {
            jsonResponse(['success' => false, 'error' => 'Корзина пуста']);
        }
        
        $total = 0;
        foreach ($cart as $item) {
            $total += $item['price'] * $item['quantity'];
        }
        
        $orderStmt = $pdo->prepare("INSERT INTO orders (user_id, total_amount, status, pickup_address) VALUES (?, ?, 'собирается', ?)");
        $orderStmt->execute([$_SESSION['user_id'], $total, $pickup_address]);
        
        $clearStmt = $pdo->prepare("DELETE FROM cart WHERE user_id = ?");
        $clearStmt->execute([$_SESSION['user_id']]);
        
        $bonusStmt = $pdo->prepare("UPDATE users SET bonus = bonus + ? WHERE id = ?");
        $bonusStmt->execute([floor($total * 0.05), $_SESSION['user_id']]);
        
        jsonResponse(['success' => true, 'total' => $total]);
        break;
    
    case 'get-orders':
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(['success' => false, 'orders' => []]);
        }
        $stmt = $pdo->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$_SESSION['user_id']]);
        jsonResponse(['success' => true, 'orders' => $stmt->fetchAll()]);
        break;
    
    default:
        jsonResponse(['success' => false, 'error' => 'Неизвестное действие']);
}
?>