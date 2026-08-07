/**
 * 测试数据种子脚本
 * 插入民宿、房型、房态日历等测试数据
 *
 * 运行方式: npx ts-node scripts/seed.ts
 */
import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'wudong_lodging',
  charset: 'utf8mb4',
};

async function seed() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('✅ 数据库连接成功');

  // 清理旧数据
  await conn.execute('DELETE FROM lodging_room_calendar WHERE 1=1');
  await conn.execute('DELETE FROM lodging_homestay_facility WHERE 1=1');
  await conn.execute('DELETE FROM lodging_homestay_image WHERE 1=1');
  await conn.execute('DELETE FROM lodging_homestay_checkin_rule WHERE 1=1');
  await conn.execute('DELETE FROM lodging_room_type WHERE 1=1');
  await conn.execute('DELETE FROM lodging_homestay WHERE 1=1');
  console.log('🧹 旧数据已清理');

  // ========== 民宿1: 乌东苗寨观景民宿 ==========
  const [r1] = await conn.execute(
    `INSERT INTO lodging_homestay (merchant_id, name, province, city, district, village, address, longitude, latitude, description, status, min_price, cover_image, avg_rating, review_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [1, '乌东苗寨观景民宿', '贵州省', '黔东南苗族侗族自治州', '雷山县', '乌东村', '乌东村一组18号', 108.1234, 26.4567,
     '坐落于雷公山腹地乌东苗寨，依山傍水而建，推开窗就是梯田云海。民宿由百年吊脚楼改造而成，保留了苗族传统建筑的精髓，内部设施现代舒适。在这里，你可以体验原生态的苗寨生活，品尝地道的苗家美食，感受浓郁的苗族文化。',
     1, 288.00, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 4.8, 126]
  );
  const homestay1Id = (r1 as any).insertId;
  console.log(`🏠 民宿1: 乌东苗寨观景民宿 (id=${homestay1Id})`);

  // ========== 民宿2: 千户苗寨山水间客栈 ==========
  const [r2] = await conn.execute(
    `INSERT INTO lodging_homestay (merchant_id, name, province, city, district, village, address, longitude, latitude, description, status, min_price, cover_image, avg_rating, review_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [1, '千户苗寨山水间客栈', '贵州省', '黔东南苗族侗族自治州', '雷山县', '西江村', '西江千户苗寨景区内南门组5号', 108.1756, 26.4989,
     '位于西江千户苗寨核心区域，闹中取静的精品客栈。步行5分钟可达观景台，夜览万家灯火。客房融入苗绣、蜡染等非遗元素，每间房都有独特的苗族文化主题。庭院设有茶室和手作体验区，让你沉浸式感受苗族非遗魅力。',
     1, 358.00, 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800', 4.6, 89]
  );
  const homestay2Id = (r2 as any).insertId;
  console.log(`🏠 民宿2: 千户苗寨山水间客栈 (id=${homestay2Id})`);

  // ========== 民宿3: 加榜梯田云端小筑 ==========
  const [r3] = await conn.execute(
    `INSERT INTO lodging_homestay (merchant_id, name, province, city, district, village, address, longitude, latitude, description, status, min_price, cover_image, avg_rating, review_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [2, '加榜梯田云端小筑', '贵州省', '黔东南苗族侗族自治州', '从江县', '加榜乡', '加车村梯田观景区8号', 108.5234, 25.6891,
     '推开窗就是中国最美梯田——加榜梯田。春看水满田畴，夏观碧波荡漾，秋赏金色稻浪，冬品水墨画卷。民宿采用原木和竹材建造，环保质朴，每个房间都有面朝梯田的大落地窗。这里没有喧嚣，只有蛙鸣鸟叫和漫天繁星。',
     1, 268.00, 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800', 4.9, 203]
  );
  const homestay3Id = (r3 as any).insertId;
  console.log(`🏠 民宿3: 加榜梯田云端小筑 (id=${homestay3Id})`);

  // ========== 房型数据 ==========
  const roomTypes = [
    // 民宿1 房型
    { homestayId: homestay1Id, name: '吊脚楼观景大床房', maxGuests: 2, roomCount: 5, bedType: '大床1.8m', areaSqm: 35, floor: '2-3层', hasWindow: 1, basePrice: 288, weekendPrice: 388, description: '独立吊脚楼建筑，苗绣装饰，观景阳台' },
    { homestayId: homestay1Id, name: '苗家风情亲子套房', maxGuests: 4, roomCount: 3, bedType: '大床1.8m+单人床', areaSqm: 55, floor: '1-2层', hasWindow: 1, basePrice: 468, weekendPrice: 568, description: '独立客厅+卧室，适合家庭出游' },
    { homestayId: homestay1Id, name: '禅意榻榻米双床房', maxGuests: 2, roomCount: 4, bedType: '榻榻米', areaSqm: 28, floor: '3层', hasWindow: 1, basePrice: 228, weekendPrice: 298, description: '日式榻榻米设计，简约禅意空间' },

    // 民宿2 房型
    { homestayId: homestay2Id, name: '苗绣主题大床房', maxGuests: 2, roomCount: 6, bedType: '大床1.8m', areaSqm: 32, floor: '2-4层', hasWindow: 1, basePrice: 358, weekendPrice: 458, description: '苗族刺绣主题软装，独立卫浴' },
    { homestayId: homestay2Id, name: '蜡染艺术景观套房', maxGuests: 2, roomCount: 3, bedType: '大床2.0m', areaSqm: 48, floor: '4层', hasWindow: 1, basePrice: 588, weekendPrice: 688, description: '蜡染艺术装饰，270°苗寨全景，独立浴缸' },
    { homestayId: homestay2Id, name: '银饰文化双床房', maxGuests: 2, roomCount: 4, bedType: '双床1.2m', areaSqm: 30, floor: '2-3层', hasWindow: 1, basePrice: 318, weekendPrice: 398, description: '苗族银饰文化主题，双床舒适配置' },

    // 民宿3 房型
    { homestayId: homestay3Id, name: '梯田全景大床房', maxGuests: 2, roomCount: 8, bedType: '大床1.8m', areaSqm: 30, floor: '1-2层', hasWindow: 1, basePrice: 268, weekendPrice: 358, description: '落地窗正对梯田，日出即景' },
    { homestayId: homestay3Id, name: '星空阁楼木屋', maxGuests: 2, roomCount: 3, bedType: '大床1.5m', areaSqm: 25, floor: '阁楼', hasWindow: 1, basePrice: 328, weekendPrice: 428, description: '阁楼天窗可观星，浪漫木屋体验' },
    { homestayId: homestay3Id, name: '竹林木屋家庭套房', maxGuests: 6, roomCount: 2, bedType: '大床+双床', areaSqm: 68, floor: '独栋', hasWindow: 1, basePrice: 688, weekendPrice: 888, description: '独立竹林木屋，两室一厅，全家出游首选' },
  ];

  for (const rt of roomTypes) {
    await conn.execute(
      `INSERT INTO lodging_room_type (homestay_id, name, max_guests, room_count, bed_type, area_sqm, floor, has_window, base_price, weekend_price, description, images, facilities, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [rt.homestayId, rt.name, rt.maxGuests, rt.roomCount, rt.bedType, rt.areaSqm, rt.floor, rt.hasWindow,
       rt.basePrice, rt.weekendPrice, rt.description,
       JSON.stringify(['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=600']),
       JSON.stringify(['WiFi', '空调', '热水淋浴', '吹风机', '一次性洗漱用品']),
       0]
    );
  }
  console.log(`🛏️  9个房型已创建`);

  // ========== 房态日历 (未来90天) ==========
  const roomTypeIds = await conn.execute('SELECT id, homestay_id, room_count, base_price, weekend_price FROM lodging_room_type ORDER BY id');
  const rows = (roomTypeIds as any)[0];

  const today = new Date();
  let calCount = 0;
  const batch: any[] = [];

  for (const row of rows) {
    for (let i = 0; i < 90; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      batch.push([
        row.homestay_id,
        row.id,
        dateStr,
        row.room_count, // availableCount
        isWeekend ? Number(row.weekend_price || row.base_price) : Number(row.base_price),
        1, // status: 可售
      ]);
      calCount++;
    }
  }

  // 批量插入
  const placeholders = batch.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
  const flatValues = batch.flat();
  await conn.execute(
    `INSERT INTO lodging_room_calendar (homestay_id, room_type_id, date, available_count, price, status) VALUES ${placeholders}`,
    flatValues
  );
  console.log(`📅 ${calCount}条房态日历已创建 (${rows.length}个房型 × 90天)`);

  // ========== 民宿图片 ==========
  const imageData = [
    { homestayId: homestay1Id, url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', sortOrder: 0, type: 1 },
    { homestayId: homestay1Id, url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800', sortOrder: 1, type: 2 },
    { homestayId: homestay1Id, url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800', sortOrder: 2, type: 2 },
    { homestayId: homestay2Id, url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800', sortOrder: 0, type: 1 },
    { homestayId: homestay2Id, url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', sortOrder: 1, type: 2 },
    { homestayId: homestay2Id, url: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=600', sortOrder: 2, type: 3 },
    { homestayId: homestay3Id, url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800', sortOrder: 0, type: 1 },
    { homestayId: homestay3Id, url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', sortOrder: 1, type: 2 },
  ];
  for (const img of imageData) {
    await conn.execute(
      `INSERT INTO lodging_homestay_image (homestay_id, url, sort_order, type) VALUES (?, ?, ?, ?)`,
      [img.homestayId, img.url, img.sortOrder, img.type]
    );
  }
  console.log(`🖼️  ${imageData.length}张民宿图片已创建`);

  // ========== 民宿设施 ==========
  const facilities = [
    { homestayId: homestay1Id, name: '免费WiFi', icon: 'wifi', category: '网络' },
    { homestayId: homestay1Id, name: '免费停车', icon: 'car', category: '交通' },
    { homestayId: homestay1Id, name: '苗家特色早餐', icon: 'coffee', category: '餐饮' },
    { homestayId: homestay1Id, name: '观景阳台', icon: 'eye', category: '景观' },
    { homestayId: homestay1Id, name: '茶室', icon: 'coffee', category: '休闲' },
    { homestayId: homestay2Id, name: '免费WiFi', icon: 'wifi', category: '网络' },
    { homestayId: homestay2Id, name: '苗绣手作体验', icon: 'heart', category: '特色体验' },
    { homestayId: homestay2Id, name: '观景露台', icon: 'eye', category: '景观' },
    { homestayId: homestay2Id, name: '行李寄存', icon: 'box', category: '服务' },
    { homestayId: homestay3Id, name: '免费WiFi', icon: 'wifi', category: '网络' },
    { homestayId: homestay3Id, name: '梯田徒步导览', icon: 'walk', category: '特色体验' },
    { homestayId: homestay3Id, name: '烧烤区', icon: 'fire', category: '餐饮' },
    { homestayId: homestay3Id, name: '竹林茶室', icon: 'coffee', category: '休闲' },
  ];
  for (const f of facilities) {
    await conn.execute(
      `INSERT INTO lodging_homestay_facility (homestay_id, name, icon, category) VALUES (?, ?, ?, ?)`,
      [f.homestayId, f.name, f.icon, f.category]
    );
  }
  console.log(`🏗️  ${facilities.length}条设施数据已创建`);

  // ========== 入住规则 ==========
  const rules = [
    { homestayId: homestay1Id, checkInTime: '14:00', checkOutTime: '12:00', requireIdCard: 1, acceptPets: 0, cancellationPolicy: '入住前3天免费取消' },
    { homestayId: homestay2Id, checkInTime: '14:00', checkOutTime: '12:00', requireIdCard: 1, acceptPets: 0, cancellationPolicy: '入住前2天免费取消' },
    { homestayId: homestay3Id, checkInTime: '15:00', checkOutTime: '11:00', requireIdCard: 1, acceptPets: 1, cancellationPolicy: '入住前7天免费取消' },
  ];
  for (const rule of rules) {
    await conn.execute(
      `INSERT INTO lodging_homestay_checkin_rule (homestay_id, check_in_time, check_out_time, require_id_card, accept_pets, cancellation_policy)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [rule.homestayId, rule.checkInTime, rule.checkOutTime, rule.requireIdCard, rule.acceptPets, rule.cancellationPolicy]
    );
  }
  console.log(`📋 入住规则已创建`);

  await conn.end();
  console.log('\n✅ 测试数据初始化完成！');
  console.log('   - 3家民宿（已上架）');
  console.log('   - 9个房型');
  console.log('   - 810条房态日历（90天 × 9房型）');
  console.log('   - 8张民宿图片');
  console.log('   - 13条设施数据');
  console.log('   - 3条入住规则');
}

seed().catch(err => {
  console.error('❌ 数据初始化失败:', err.message);
  process.exit(1);
});
