/**
 * 追加10家民宿测试数据
 * 运行方式: npx tsx scripts/seed-more.ts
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

const HOMESTAYS = [
  { merchantId: 2, name: '肇兴侗寨鼓楼人家', city: '黔东南苗族侗族自治州', district: '黎平县', village: '肇兴侗寨', address: '肇兴侗寨鼓楼群旁12号', description: '位于中国最美侗寨——肇兴侗寨核心区，紧邻仁团鼓楼。民宿由侗族传统木楼改造，保留榫卯结构，房间内可听到侗族大歌声。主人是侗族大歌传承人，晚上可组织听歌、学歌体验。', minPrice: 238, coverImage: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800', avgRating: 4.7, reviewCount: 98, longitude: 109.1345, latitude: 26.0876 },
  { merchantId: 2, name: '镇远古城河畔人家', city: '黔东南苗族侗族自治州', district: '镇远县', village: '舞阳镇', address: '舞阳河畔古巷8号', description: '坐落于镇远古城舞阳河畔，推窗即见碧水穿城。民宿由明清古建筑修缮而成，青砖黛瓦，天井回廊。坐在临河露台上品茗，看扁舟划过，听船工号子，感受两千多年古城的悠然气息。', minPrice: 328, coverImage: 'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800', avgRating: 4.5, reviewCount: 156, longitude: 108.4201, latitude: 27.0489 },
  { merchantId: 3, name: '黄果树瀑布山居', city: '安顺市', district: '镇宁布依族苗族自治县', village: '黄果树镇', address: '黄果树景区北门500米', description: '距离亚洲最大瀑布仅500米，清晨在鸟鸣和水声中自然醒来。民宿以布依族石板房为设计灵感，就地取材的天然石板砌墙，冬暖夏凉。顶楼观景台可远眺瀑布水雾彩虹。', minPrice: 398, coverImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800', avgRating: 4.8, reviewCount: 234, longitude: 105.6742, latitude: 25.9981 },
  { merchantId: 3, name: '梵净山云舍禅居', city: '铜仁市', district: '江口县', village: '太平镇', address: '梵净山山脚云舍村3号', description: '位于梵净山世界自然遗产地山脚，推门即见红云金顶。民宿以禅意设计为主，素雅的竹木空间，每间房都有山景落地窗。提供瑜伽垫、冥想音乐，还有山泉水泡的梵净翠芽茶。', minPrice: 458, coverImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', avgRating: 4.9, reviewCount: 312, longitude: 108.7890, latitude: 27.9086 },
  { merchantId: 1, name: '荔波小七孔水岸民宿', city: '黔南布依族苗族自治州', district: '荔波县', village: '瑶山乡', address: '小七孔景区东门水岸路6号', description: '毗邻地球腰带上的绿宝石——荔波小七孔。民宿坐落在樟江河畔，翠竹环绕。房间以水族文化为设计元素，采用蓝靛染色布艺装饰。步行可达水上森林、拉雅瀑布，夏日避暑绝佳去处。', minPrice: 338, coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', avgRating: 4.6, reviewCount: 178, longitude: 107.6689, latitude: 25.3876 },
  { merchantId: 4, name: '青岩古镇时光里客栈', city: '贵阳市', district: '花溪区', village: '青岩镇', address: '青岩古镇明清街22号', description: '藏在贵阳青岩古镇六百年的石板街上，由清末老宅精心改造。院落中有一棵百年桂花树，花开时节满院飘香。出门就是古镇美食街，青岩猪脚、糕粑稀饭近在咫尺。', minPrice: 288, coverImage: 'https://images.unsplash.com/photo-1582610116397-edb318620f90?w=800', avgRating: 4.4, reviewCount: 189, longitude: 106.6857, latitude: 26.3385 },
  { merchantId: 4, name: '万峰林布依稻香民宿', city: '黔西南布依族苗族自治州', district: '兴义市', village: '万峰林街道', address: '纳灰村稻田观景大道15号', description: '被徐霞客赞叹"天下山峰何其多，唯有此处峰成林"的万峰林脚下。民宿四周是连绵稻田，春天油菜花开金黄遍地，秋天稻浪翻滚。布依族主理人亲手烹饪的五色花米饭不可错过。', minPrice: 318, coverImage: 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=800', avgRating: 4.7, reviewCount: 145, longitude: 104.9087, latitude: 25.0256 },
  { merchantId: 5, name: '岜沙苗寨枪手部落', city: '黔东南苗族侗族自治州', district: '从江县', village: '丙妹镇', address: '岜沙苗寨中心广场旁', description: '中国最后一个枪手部落——岜沙苗寨。民宿还原岜沙人的树皮屋顶和竹编墙体，窗外就是古树参天的原始森林。可以体验镰刀剃头、火枪表演等独特民俗，感受远古部落文化的魅力。', minPrice: 258, coverImage: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=800', avgRating: 4.3, reviewCount: 87, longitude: 108.8987, latitude: 25.7856 },
  { merchantId: 5, name: '马岭河峡谷翠竹山房', city: '黔西南布依族苗族自治州', district: '兴义市', village: '桔山街道', address: '马岭河峡谷景区入口旁', description: '紧邻地球最美伤疤——马岭河大峡谷。民宿掩映在翠竹丛中，瀑布声隐约可闻。清晨在露台上可看到峡谷升腾的云雾，宛若仙境。提供峡谷徒步向导服务，带你探索钙化瀑布群的壮美。', minPrice: 348, coverImage: 'https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?w=800', avgRating: 4.6, reviewCount: 112, longitude: 104.9123, latitude: 25.0987 },
  { merchantId: 3, name: '雷公山云顶茶园木屋', city: '黔东南苗族侗族自治州', district: '雷山县', village: '丹江镇', address: '雷公山云顶茶园山顶路1号', description: '海拔1800米的雷公山之巅，终年云雾缭绕的有机茶园中。全实木建造的山顶木屋，躺在床上就能看日出云海。春可采茶制茶，夏避酷暑，秋赏红叶，冬观雾凇。每间木屋配私汤温泉。', minPrice: 528, coverImage: 'https://images.unsplash.com/photo-1444090542259-0af8fa96557e?w=800', avgRating: 4.9, reviewCount: 267, longitude: 108.2123, latitude: 26.3876 },
];

const ROOM_TYPES = [
  ['侗寨鼓楼观景大床房', '侗族刺绣家庭房', '临水阁楼双床房'],
  ['河景大床房', '古宅豪华套房', '临河阳台双床房'],
  ['瀑布观景大床房', '石板屋家庭套房', '山景双床房'],
  ['云海大床房', '禅修套房', '山林双床房'],
  ['水岸大床房', '水族风情套房', '河景双床房'],
  ['古镇庭院大床房', '桂花香豪华套房', '庭院双床房'],
  ['稻田全景大床房', '布依特色家庭套房', '田园双床房'],
  ['苗寨景观大床房', '树皮屋特色套房', '部落双床房'],
  ['峡谷观景大床房', '竹林豪华套房', '翠竹双床房'],
  ['云海日出大床房', '私汤温泉套房', '茶园双床房'],
];

async function seed() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('✅ 数据库连接成功');

  const today = new Date();
  let calInsertCount = 0;

  for (let i = 0; i < HOMESTAYS.length; i++) {
    const h = HOMESTAYS[i];

    // 插入民宿
    const [r] = await conn.execute(
      `INSERT INTO lodging_homestay (merchant_id, name, province, city, district, village, address, longitude, latitude, description, status, min_price, cover_image, avg_rating, review_count)
       VALUES (?, ?, '贵州省', ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
      [h.merchantId, h.name, h.city, h.district, h.village, h.address, h.longitude, h.latitude, h.description, h.minPrice, h.coverImage, h.avgRating, h.reviewCount]
    );
    const homestayId = (r as any).insertId;

    // 插入3个房型
    const rtNames = ROOM_TYPES[i];
    const basePrices = [h.minPrice, Math.round(h.minPrice * 1.6), Math.round(h.minPrice * 0.8)];
    const weekendPrices = [Math.round(h.minPrice * 1.35), Math.round(h.minPrice * 2.0), Math.round(h.minPrice * 1.05)];
    const roomCounts = [6, 3, 4];
    const maxGuestss = [2, 4, 2];

    for (let j = 0; j < 3; j++) {
      const [rtR] = await conn.execute(
        `INSERT INTO lodging_room_type (homestay_id, name, max_guests, room_count, bed_type, area_sqm, floor, has_window, base_price, weekend_price, description, images, facilities, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
        [homestayId, rtNames[j], maxGuestss[j], roomCounts[j],
         j === 1 ? '大床1.8m+榻榻米' : (j === 2 ? '双床1.2m' : '大床1.8m'),
         j === 1 ? 45 : (j === 2 ? 28 : 32),
         j === 1 ? '1-2层' : (j === 2 ? '2-3层' : '2-4层'),
         basePrices[j], weekendPrices[j],
         `${rtNames[j]} - 独立卫浴，苗侗文化装饰`,
         JSON.stringify(['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=600']),
         JSON.stringify(['WiFi', '空调', '热水淋浴', '吹风机']),
         j]
      );
      const roomTypeId = (rtR as any).insertId;

      // 插入90天房态日历
      const batch: any[] = [];
      for (let d = 0; d < 90; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() + d);
        const dateStr = date.toISOString().split('T')[0];
        const dayOfWeek = date.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        batch.push(homestayId, roomTypeId, dateStr, roomCounts[j], isWeekend ? weekendPrices[j] : basePrices[j], 1);
        calInsertCount++;
      }

      const rowPlaceholders = Array.from({ length: 90 }, () => '(?, ?, ?, ?, ?, ?)').join(', ');
      await conn.execute(
        `INSERT INTO lodging_room_calendar (homestay_id, room_type_id, date, available_count, price, status) VALUES ${rowPlaceholders}`,
        batch
      );
    }

    // 插入图片
    const images = [
      [h.coverImage, 0, 1],
      ['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=600', 1, 2],
      ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 2, 2],
    ];
    for (const img of images) {
      await conn.execute(
        `INSERT INTO lodging_homestay_image (homestay_id, url, sort_order, type) VALUES (?, ?, ?, ?)`,
        [homestayId, img[0], img[1], img[2]]
      );
    }

    // 插入设施
    const facilities = [
      ['免费WiFi', 'wifi', '网络'], ['免费停车', 'car', '交通'], ['当地特色早餐', 'coffee', '餐饮'],
      ['观景露台', 'eye', '景观'], ['24小时热水', 'water', '卫浴'], ['行李寄存', 'box', '服务'],
    ];
    for (const f of facilities) {
      await conn.execute(
        `INSERT INTO lodging_homestay_facility (homestay_id, name, icon, category) VALUES (?, ?, ?, ?)`,
        [homestayId, f[0], f[1], f[2]]
      );
    }

    // 插入入住规则
    await conn.execute(
      `INSERT INTO lodging_homestay_checkin_rule (homestay_id, check_in_time, check_out_time, require_id_card, accept_pets, cancellation_policy)
       VALUES (?, '14:00', '12:00', 1, ?, ?)`,
      [homestayId, i % 3 === 0 ? 1 : 0, i % 2 === 0 ? '入住前3天免费取消' : '入住前2天免费取消']
    );

    console.log(`🏠 [${i + 1}/10] ${h.name} (id=${homestayId})`);
  }

  await conn.end();
  console.log(`\n✅ 10家民宿追加完成！`);
  console.log(`   - 10家民宿 + 30个房型 + ${calInsertCount}条房态日历`);
  console.log(`   - 30张图片 + 60条设施 + 10条入住规则`);
}

seed().catch(err => { console.error('❌ 失败:', err.message); process.exit(1); });
