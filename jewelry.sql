-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Апр 29 2026 г., 15:28
-- Версия сервера: 10.4.32-MariaDB
-- Версия PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `jewelry`
--

-- --------------------------------------------------------

--
-- Структура таблицы `cart`
--

CREATE TABLE `cart` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `cart`
--

INSERT INTO `cart` (`id`, `user_id`, `product_id`, `quantity`, `created_at`) VALUES
(1, 1, 1, 2, '2026-04-14 16:12:41'),
(2, 1, 3, 1, '2026-04-14 16:12:41'),
(3, 1, 7, 3, '2026-04-14 16:12:41'),
(4, 2, 2, 1, '2026-04-14 16:12:41'),
(5, 2, 5, 2, '2026-04-14 16:12:41');

-- --------------------------------------------------------

--
-- Структура таблицы `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'собирается',
  `pickup_address` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `total_amount`, `status`, `pickup_address`, `created_at`) VALUES
(1, 1, 24990.00, 'готов', 'ТРЦ «Альтаир», ул. Свободы, 10', '2026-04-09 16:12:41'),
(2, 1, 11500.00, 'собирается', 'Бутик Isabella, ул. Кирова, 5', '2026-04-12 16:12:41'),
(3, 1, 8990.00, 'готов', 'ТЦ «Ярославский», пр-т Ленина, 25', '2026-04-04 16:12:41'),
(4, 2, 7290.00, 'готов', 'ТРЦ «Альтаир», ул. Свободы, 10', '2026-04-11 16:12:41'),
(5, 3, 45900.00, 'собирается', 'Бутик Isabella, ул. Кирова, 5', '2026-04-13 16:12:41'),
(6, 4, 4990.00, 'собирается', 'ТРЦ «Альтаир», ул. Свободы, 10', '2026-04-14 16:22:59');

-- --------------------------------------------------------

--
-- Структура таблицы `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `category` varchar(50) NOT NULL,
  `material` varchar(50) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `images` text DEFAULT NULL,
  `sku` varchar(50) DEFAULT NULL,
  `is_new` tinyint(1) DEFAULT 0,
  `is_on_sale` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `products`
--

INSERT INTO `products` (`id`, `name`, `category`, `material`, `price`, `description`, `image_url`, `images`, `sku`, `is_new`, `is_on_sale`, `created_at`) VALUES
(1, 'Кольцо «Весенняя роза»', 'кольца', 'золото', 4990.00, 'Нежное кольцо с розовым кварцем в позолоте. Идеально для весеннего образа. Размеры: 16, 17, 18.', 'images/ring1.jpg', 'images/ring1.jpg,images/ring1-2.jpg,images/ring1-3.jpg', 'R001', 1, 0, '2026-04-14 16:12:41'),
(2, 'Серьги «Изумрудный шарм»', 'серьги', 'серебро', 7290.00, 'Элегантные серьги с изумрудами в серебряной оправе. Длина: 3 см.', 'images/earrings1.jpg', 'images/earrings1.jpg,images/earrings1-2.jpg', 'E001', 1, 1, '2026-04-14 16:12:41'),
(3, 'Браслет «Любовь»', 'браслеты', 'золото', 11500.00, 'Браслет с розовым кварцем и фианитами. Символ любви и нежности. Длина: 18 см + регулятор.', 'images/bracelet1.jpg', 'images/bracelet1.jpg,images/bracelet1-2.jpg', 'B001', 0, 0, '2026-04-14 16:12:41'),
(4, 'Часы «Green Petal»', 'часы', 'родий', 24990.00, 'Дизайнерские часы с зеленым циферблатом и родиевым покрытием. Водозащита: 5 ATM.', 'images/watch1.jpg', 'images/watch1.jpg,images/watch1-2.jpg,images/watch1-3.jpg', 'W001', 1, 0, '2026-04-14 16:12:41'),
(5, 'Подвеска «Ангел»', 'подвески', 'серебро', 3450.00, 'Нежная подвеска в виде ангела из серебра. Цепочка в комплекте.', 'images/pendant1.jpg', 'images/pendant1.jpg', 'P001', 0, 0, '2026-04-14 16:12:41'),
(6, 'Колье «Королевское»', 'колье', 'платина', 45900.00, 'Роскошное колье из платины с бриллиантами. Вес: 5.2 г.', 'images/kole1.jpg', 'images/kole1.jpg,images/kole1-2.jpg', 'K001', 1, 0, '2026-04-14 16:12:41'),
(7, 'Серьги-гвоздики', 'серьги', 'золото', 8990.00, 'Классические серьги-гвоздики с фианитами. Подходят для ежедневной носки.', 'images/earrings2.jpg', 'images/earrings2.jpg', 'E002', 0, 1, '2026-04-14 16:12:41'),
(8, 'Браслет-цепочка', 'браслеты', 'серебро', 3290.00, 'Тонкий браслет-цепочка из серебра. Застежка-лобстер.', 'images/bracelet2.jpg', 'images/bracelet2.jpg', 'B002', 0, 0, '2026-04-14 16:12:41'),
(9, 'Кольцо с бриллиантом', 'кольца', 'золото', 35900.00, 'Элегантное кольцо с бриллиантом 0.5 карата. Сертификат прилагается.', 'images/ring2.jpg', 'images/ring2.jpg,images/ring2-2.jpg', 'R002', 1, 0, '2026-04-14 16:12:41'),
(10, 'Шарм «Сердце»', 'шармы', 'серебро', 1890.00, 'Миниатюрный шарм в виде сердца. Подходит для браслетов Pandora.', 'images/charm1.jpg', 'images/charm1.jpg', 'C001', 0, 0, '2026-04-14 16:12:41');

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `bonus` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `users`
--

INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `phone`, `bonus`, `created_at`) VALUES
(1, 'test@mail.ru', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Елизавета Тестовая', '+7 (999) 123-45-67', 1500, '2026-04-14 16:12:41'),
(2, 'ivan@mail.ru', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Иван Петров', '+7 (999) 234-56-78', 750, '2026-04-14 16:12:41'),
(3, 'maria@mail.ru', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Мария Сидорова', '+7 (999) 345-67-89', 3200, '2026-04-14 16:12:41'),
(4, 'shkuratovaelisaveta@yandex.ru', '$2y$10$k37lmSw4/gkIlcF3lu0PjO.aT2.YcQM7BqcMWtQu9U4GfOC758492', 'Андреевна Шкуратова Елизавета', '89960480949', 249, '2026-04-14 16:22:14');

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Индексы таблицы `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Индексы таблицы `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `cart`
--
ALTER TABLE `cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблицы `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблицы `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT для таблицы `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
