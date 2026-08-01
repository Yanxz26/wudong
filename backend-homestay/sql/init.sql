-- ============================================
-- 乌东文旅 住模块 数据库初始化脚本
-- 引擎: InnoDB, 字符集: utf8mb4
-- ============================================

CREATE DATABASE IF NOT EXISTS `wudong_lodging`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `wudong_lodging`;

-- ============================================
-- 1. 民宿主表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_homestay` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家用户ID（关联平台用户表）',
  `name` VARCHAR(100) NOT NULL COMMENT '民宿名称',
  `province` VARCHAR(50) DEFAULT '' COMMENT '省',
  `city` VARCHAR(50) DEFAULT '' COMMENT '市',
  `district` VARCHAR(50) DEFAULT '' COMMENT '区/县',
  `village` VARCHAR(100) DEFAULT '' COMMENT '苗寨/村名',
  `address` VARCHAR(255) DEFAULT '' COMMENT '详细地址',
  `longitude` DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
  `latitude` DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
  `description` TEXT COMMENT '民宿描述',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待审核, 1-已上架, 2-已驳回, 3-已下架',
  `audit_remark` VARCHAR(255) DEFAULT '' COMMENT '审核备注',
  `min_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最低价格',
  `cover_image` VARCHAR(500) DEFAULT '' COMMENT '封面图URL',
  `avg_rating` DECIMAL(2,1) NOT NULL DEFAULT 0.0 COMMENT '平均评分',
  `review_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '评价数量',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '软删除标记',
  PRIMARY KEY (`id`),
  INDEX `idx_merchant` (`merchant_id`),
  INDEX `idx_city_district` (`city`, `district`),
  INDEX `idx_status` (`status`),
  INDEX `idx_min_price` (`min_price`),
  INDEX `idx_avg_rating` (`avg_rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='民宿主表';

-- ============================================
-- 2. 房型表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_room_type` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `name` VARCHAR(100) NOT NULL COMMENT '房型名称',
  `max_guests` TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT '最大入住人数',
  `room_count` SMALLINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '该房型总间数',
  `bed_type` VARCHAR(50) DEFAULT '' COMMENT '床型（大床/双床/榻榻米）',
  `area_sqm` DECIMAL(6,2) DEFAULT NULL COMMENT '面积（平方米）',
  `floor` VARCHAR(20) DEFAULT '' COMMENT '楼层',
  `has_window` TINYINT NOT NULL DEFAULT 1 COMMENT '是否有窗',
  `base_price` DECIMAL(10,2) NOT NULL COMMENT '基础价格（平日价）',
  `weekend_price` DECIMAL(10,2) DEFAULT NULL COMMENT '周末价格',
  `holiday_price` DECIMAL(10,2) DEFAULT NULL COMMENT '节假日价格',
  `description` TEXT COMMENT '房型描述',
  `images` JSON DEFAULT NULL COMMENT '房型图片URL列表',
  `facilities` JSON DEFAULT NULL COMMENT '房型设施列表',
  `sort_order` SMALLINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序序号',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_homestay` (`homestay_id`),
  INDEX `idx_base_price` (`base_price`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='房型表';

-- ============================================
-- 3. 房态日历表（核心表 - 每日库存和价格）
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_room_calendar` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `room_type_id` INT UNSIGNED NOT NULL COMMENT '房型ID',
  `date` DATE NOT NULL COMMENT '日期',
  `available_count` SMALLINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '当日可售房间数',
  `price` DECIMAL(10,2) NOT NULL COMMENT '当日实际价格',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 0-关闭, 1-可售, 2-售罄',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_room_date` (`room_type_id`, `date`),
  INDEX `idx_homestay_date` (`homestay_id`, `date`),
  INDEX `idx_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='房态日历表';

-- ============================================
-- 4. 民宿图片表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_homestay_image` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `url` VARCHAR(500) NOT NULL COMMENT '图片URL',
  `sort_order` SMALLINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序序号',
  `type` TINYINT NOT NULL DEFAULT 1 COMMENT '图片类型: 1-外观, 2-内部, 3-周边',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_homestay` (`homestay_id`),
  INDEX `idx_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='民宿图片表';

-- ============================================
-- 5. 民宿设施表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_homestay_facility` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `name` VARCHAR(50) NOT NULL COMMENT '设施名称',
  `icon` VARCHAR(100) DEFAULT '' COMMENT '设施图标',
  `category` VARCHAR(50) DEFAULT '' COMMENT '设施分类',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_homestay` (`homestay_id`),
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='民宿设施表';

-- ============================================
-- 6. 民宿收藏表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_homestay_collect` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_homestay` (`user_id`, `homestay_id`),
  INDEX `idx_user` (`user_id`),
  INDEX `idx_homestay` (`homestay_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='民宿收藏表';

-- ============================================
-- 7. 民宿评价表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_homestay_review` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `order_id` INT UNSIGNED NOT NULL COMMENT '订单ID（必须完成入住才能评价）',
  `rating` DECIMAL(2,1) NOT NULL COMMENT '评分（1-5）',
  `content` TEXT COMMENT '评价内容',
  `images` JSON DEFAULT NULL COMMENT '评价图片URL列表',
  `merchant_reply` TEXT COMMENT '商家回复',
  `merchant_reply_time` DATETIME DEFAULT NULL COMMENT '商家回复时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 0-已隐藏, 1-正常',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_homestay` (`homestay_id`),
  INDEX `idx_user` (`user_id`),
  INDEX `idx_order` (`order_id`),
  INDEX `idx_rating` (`rating`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='民宿评价表';

-- ============================================
-- 8. 入住规则表
-- ============================================
CREATE TABLE IF NOT EXISTS `lodging_homestay_checkin_rule` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `homestay_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `check_in_time` VARCHAR(10) NOT NULL DEFAULT '14:00' COMMENT '入住时间',
  `check_out_time` VARCHAR(10) NOT NULL DEFAULT '12:00' COMMENT '退房时间',
  `require_id_card` TINYINT NOT NULL DEFAULT 1 COMMENT '是否需要身份证',
  `accept_pets` TINYINT NOT NULL DEFAULT 0 COMMENT '是否允许宠物',
  `smoking_policy` TINYINT NOT NULL DEFAULT 1 COMMENT '吸烟政策: 0-禁烟, 1-允许, 2-指定区域',
  `quiet_hours_start` VARCHAR(10) DEFAULT '22:00' COMMENT '安静时段开始',
  `quiet_hours_end` VARCHAR(10) DEFAULT '07:00' COMMENT '安静时段结束',
  `extra_bed_policy` TEXT COMMENT '加床政策',
  `children_policy` TEXT COMMENT '儿童政策',
  `cancellation_policy` TEXT COMMENT '取消政策',
  `other_rules` TEXT COMMENT '其他规则',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_homestay` (`homestay_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='入住规则表';
