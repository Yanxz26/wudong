/**
 * 补充民宿 - 确保每个城市不同区县均有民宿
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
  // ===== 黔东南 补充 =====
  { merchantId: 3, name: '黎平侗乡山居', city: '黔东南苗族侗族自治州', district: '黎平县', village: '肇兴镇', address: '肇兴侗寨仁团鼓楼旁15号', description: '紧邻侗族鼓楼，推窗即见侗寨晨雾。纯侗族木构建筑，榫卯结构无一颗铁钉。主人是侗族刺绣传承人，可跟随学习侗绣技艺。', minPrice: 268, avgRating: 4.5, reviewCount: 67, longitude: 109.1356, latitude: 26.0889 },
  { merchantId: 4, name: '镇远青龙洞水云间', city: '黔东南苗族侗族自治州', district: '镇远县', village: '舞阳镇', address: '青龙洞古建筑群对岸8号', description: '正对青龙洞古建筑群，舞阳河从窗前蜿蜒而过。清末盐商宅邸改建，保留了马头墙和雕花门窗。', minPrice: 388, avgRating: 4.6, reviewCount: 89, longitude: 108.4212, latitude: 27.0490 },

  // ===== 安顺 补充（原仅镇宁县1家，补齐西秀区2、紫云县2、镇宁县1） =====
  { merchantId: 2, name: '龙宫喀斯特山水民宿', city: '安顺市', district: '西秀区', village: '龙宫镇', address: '龙宫景区游客中心旁3号', description: '毗邻中国最美水溶洞——龙宫。民宿依山势而建，部分墙体直接利用天然喀斯特石壁。可在庭院中聆听暗河水流声入睡。', minPrice: 328, avgRating: 4.4, reviewCount: 56, longitude: 105.9234, latitude: 26.1123 },
  { merchantId: 5, name: '旧州古镇屯堡人家', city: '安顺市', district: '西秀区', village: '旧州镇', address: '旧州古镇屯堡文化街12号', description: '六百年前大明屯堡文化的活化石。民宿由明代屯堡老宅改造，石墙石瓦石窗，身着凤阳汉装的嬢嬢做地道的屯堡菜。', minPrice: 258, avgRating: 4.3, reviewCount: 48, longitude: 106.0345, latitude: 26.2456 },
  { merchantId: 1, name: '格凸河蜘蛛人客栈', city: '安顺市', district: '紫云苗族布依族自治县', village: '格凸河镇', address: '格凸河景区大门旁6号', description: '格凸河畔，蜘蛛人徒手攀岩的故乡。苗族特色客栈，可观看世界独一无二的蜘蛛人绝壁攀岩表演。', minPrice: 298, avgRating: 4.3, reviewCount: 43, longitude: 106.3456, latitude: 25.6789 },
  { merchantId: 3, name: '紫云苗王山寨民宿', city: '安顺市', district: '紫云苗族布依族自治县', village: '火花镇', address: '火花镇苗王山寨6号', description: '隐藏于紫云深山中的苗族秘境。原生态苗寨木屋，清晨在苗家芦笙中醒来。可体验苗族蜡染、银饰制作，品尝地道酸汤鱼和糯米酒。', minPrice: 238, avgRating: 4.1, reviewCount: 28, longitude: 106.2234, latitude: 25.5678 },

  // ===== 贵阳 补充（花溪区2、修文县2） =====
  { merchantId: 5, name: '天河潭水韵人家', city: '贵阳市', district: '花溪区', village: '石板镇', address: '天河潭景区水乡街9号', description: '天河潭畔的喀斯特山水民宿，房间窗外即是瀑布深潭。溶洞、暗河、瀑布、水车融为一体，贵阳近郊清凉避暑地。', minPrice: 358, avgRating: 4.5, reviewCount: 78, longitude: 106.5789, latitude: 26.4123 },
  { merchantId: 3, name: '修文阳明文化书院', city: '贵阳市', district: '修文县', village: '龙场镇', address: '阳明文化园旁2号', description: '坐落于王阳明悟道之地——修文龙场。以阳明心学为主题的文人雅居，每间房以心学典故命名。书房藏书千册。', minPrice: 318, avgRating: 4.7, reviewCount: 134, longitude: 106.5987, latitude: 26.8456 },
  { merchantId: 2, name: '修文苏格兰牧场度假屋', city: '贵阳市', district: '修文县', village: '久长镇', address: '苏格兰牧场度假区内8号', description: '贵阳版苏格兰高地风情。欧式木屋建筑群坐落在高山草甸之上，蓝天白云下绿草如茵。骑马、滑草、BBQ、篝火晚会一应俱全。', minPrice: 438, avgRating: 4.4, reviewCount: 92, longitude: 106.6345, latitude: 26.9123 },

  // ===== 铜仁 补充（江口县已有梵净山，补齐石阡县2、沿河县2） =====
  { merchantId: 1, name: '石阡温泉养生民宿', city: '铜仁市', district: '石阡县', village: '汤山镇', address: '石阡温泉度假区温泉路5号', description: '中国温泉之乡——石阡。民宿引天然温泉水入户，每间房配备私汤泡池。泉水富含硒、锶等多种矿物质。', minPrice: 398, avgRating: 4.6, reviewCount: 156, longitude: 108.2345, latitude: 27.5234 },
  { merchantId: 4, name: '石阡苔茶茶山小院', city: '铜仁市', district: '石阡县', village: '龙塘镇', address: '石阡苔茶生态茶园山顶', description: '被万亩苔茶园环抱的茶山小院。石阡苔茶是贵州三大名茶之一，可跟随茶农采茶、炒茶。坐在茶山观景台上品茗，满目苍翠。', minPrice: 338, avgRating: 4.5, reviewCount: 63, longitude: 108.3123, latitude: 27.4567 },
  { merchantId: 2, name: '沿河乌江画廊客栈', city: '铜仁市', district: '沿河土家族自治县', village: '和平镇', address: '乌江山峡百里画廊入口旁', description: '乌江百里画廊起点，土家族风情客栈。推窗就是乌江峡谷的壮丽山水画卷。土家族主理人的酸汤鱼和社饭是招牌。', minPrice: 268, avgRating: 4.4, reviewCount: 67, longitude: 108.4567, latitude: 28.5678 },
  { merchantId: 5, name: '沿河乌江悬崖山居', city: '铜仁市', district: '沿河土家族自治县', village: '思渠镇', address: '乌江悬崖步道旁3号', description: '悬于乌江峡谷百米悬崖之上，全玻璃观景阳台直面乌江天险。脚下江水奔流，头顶雄鹰盘旋。土家摆手舞篝火晚会每晚举行。', minPrice: 458, avgRating: 4.7, reviewCount: 112, longitude: 108.3987, latitude: 28.6234 },

  // ===== 黔南 补充（荔波县已有小七孔，补齐平塘县2、荔波县1） =====
  { merchantId: 4, name: '平塘天眼星辰民宿', city: '黔南布依族苗族自治州', district: '平塘县', village: '克度镇', address: '天文小镇星辰路18号', description: '距中国天眼FAST仅3公里，天文主题民宿。每间房配备天文望远镜，屋顶有观星平台。白天参观天眼，夜晚遨游星海。', minPrice: 368, avgRating: 4.8, reviewCount: 201, longitude: 106.8567, latitude: 25.6456 },
  { merchantId: 3, name: '平塘天空之桥云端宿', city: '黔南布依族苗族自治州', district: '平塘县', village: '通州镇', address: '天空之桥服务区旁2号', description: '正对世界最高混凝土桥塔——平塘特大桥（天空之桥）。悬于山腰的玻璃民宿，躺在浴缸里就能欣赏大桥在云海中若隐若现的壮景。', minPrice: 488, avgRating: 4.9, reviewCount: 278, longitude: 106.9234, latitude: 25.7234 },
  { merchantId: 5, name: '茂兰原始森林木屋', city: '黔南布依族苗族自治州', district: '荔波县', village: '茂兰镇', address: '茂兰国家级自然保护区边缘3号', description: '毗邻地球同纬度最后的原始森林——茂兰喀斯特森林。木屋隐身于丛林之中，门前溪水潺潺。', minPrice: 298, avgRating: 4.3, reviewCount: 45, longitude: 108.0123, latitude: 25.3123 },

  // ===== 黔西南 补充（兴义市已有2家，补齐晴隆县2、贞丰县2） =====
  { merchantId: 1, name: '晴隆二十四道拐驿站', city: '黔西南布依族苗族自治州', district: '晴隆县', village: '莲城镇', address: '二十四道拐观景台旁10号', description: '坐落在抗战生命线——二十四道拐旁。民国风情主题，老式留声机、复古海报、青砖木窗。顶楼可俯瞰二十四道拐全貌。', minPrice: 258, avgRating: 4.5, reviewCount: 89, longitude: 105.2123, latitude: 25.8345 },
  { merchantId: 4, name: '晴隆阿妹戚托小镇民宿', city: '黔西南布依族苗族自治州', district: '晴隆县', village: '三宝街道', address: '阿妹戚托小镇彝族风情街5号', description: '全国唯一整乡搬迁的彝族小镇。民宿以彝族太阳历和虎图腾为设计元素。晚间广场上演国家级非遗阿妹戚托舞，震撼心灵。', minPrice: 238, avgRating: 4.4, reviewCount: 56, longitude: 105.2567, latitude: 25.8987 },
  { merchantId: 2, name: '贞丰双乳峰布依庭院', city: '黔西南布依族苗族自治州', district: '贞丰县', village: '者相镇', address: '双乳峰景区布依风情街6号', description: '正对天下奇观——贞丰双乳峰。布依族传统三合院改造，石板房、石磨、水车营造浓郁布依风情。布依八音坐唱和蓝靛染体验是独家特色。', minPrice: 288, avgRating: 4.2, reviewCount: 34, longitude: 105.6345, latitude: 25.3987 },
  { merchantId: 3, name: '贞丰三岔河湖畔木屋', city: '黔西南布依族苗族自治州', district: '贞丰县', village: '者相镇', address: '三岔河国际露营基地旁', description: '三岔河碧波湖畔的独栋木屋群。出门即湖，可垂钓、划船、环湖骑行。秋季湖岸枫叶似火，冬季候鸟成群。是户外运动和摄影爱好者的天堂。', minPrice: 328, avgRating: 4.5, reviewCount: 78, longitude: 105.5987, latitude: 25.4123 },
];

const ROOM_TYPES = [
  // 黔东南
  ['侗寨观景大床房', '侗族文化套房', '双床标准间'],          // 黎平侗乡山居
  ['江景大床房', '豪华套房', '双床标准间'],                   // 镇远青龙洞水云间
  // 安顺
  ['山水大床房', '家庭套房', '双床标准间'],                   // 龙宫
  ['屯堡文化大床房', '屯堡家庭套房', '双床标准间'],           // 旧州
  ['苗寨景观大床房', '家庭套房', '双床标准间'],               // 格凸河
  ['苗王山寨大床房', '苗家吊脚楼套房', '双床标准间'],         // 紫云苗王
  // 贵阳
  ['水景大床房', '家庭套房', '双床标准间'],                   // 天河潭
  ['心学书居大床房', '文人雅居套房', '双床标准间'],           // 修文阳明
  ['苏格兰风情大床房', '牧场家庭套房', '双床标准间'],         // 修文牧场
  // 铜仁
  ['温泉私汤大床房', '温泉家庭套房', '双床标准间'],           // 石阡温泉
  ['茶山大床房', '茶山家庭套房', '双床标准间'],               // 石阡茶山
  ['峡谷江景大床房', '家庭套房', '双床标准间'],               // 沿河乌江
  ['悬崖江景大床房', '悬崖套房', '双床标准间'],               // 沿河悬崖
  // 黔南
  ['天文主题大床房', '星空家庭套房', '双床标准间'],           // 平塘天眼
  ['云端大床房', '云端豪华套房', '双床标准间'],               // 平塘天空之桥
  ['森林木屋大床房', '丛林家庭木屋', '双床标准间'],           // 茂兰
  // 黔西南
  ['民国风情大床房', '家庭套房', '双床标准间'],               // 晴隆二十四道拐
  ['彝族文化大床房', '彝族家庭套房', '双床标准间'],           // 晴隆阿妹戚托
  ['布依庭院大床房', '布依家庭套房', '双床标准间'],           // 贞丰双乳峰
  ['湖景木屋大床房', '湖畔家庭木屋', '双床标准间'],           // 贞丰三岔河
];

async function seed() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('✅ 数据库连接成功');

  const today = new Date();
  let calCount = 0;

  for (let i = 0; i < HOMESTAYS.length; i++) {
    const h = HOMESTAYS[i];
    const [r] = await conn.execute(
      `INSERT INTO lodging_homestay (merchant_id, name, province, city, district, village, address, longitude, latitude, description, status, min_price, cover_image, avg_rating, review_count)
       VALUES (?, ?, '贵州省', ?, ?, ?, ?, ?, ?, ?, 1, ?, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', ?, ?)`,
      [h.merchantId, h.name, h.city, h.district, h.village, h.address, h.longitude, h.latitude, h.description, h.minPrice, h.avgRating, h.reviewCount]
    );
    const homestayId = (r as any).insertId;
    const [base, suite, twin] = [h.minPrice, Math.round(h.minPrice * 1.6), Math.round(h.minPrice * 0.8)];
    const [wBase, wSuite, wTwin] = [Math.round(h.minPrice * 1.35), Math.round(h.minPrice * 2.0), Math.round(h.minPrice * 1.05)];
    const prices = [[base, wBase], [suite, wSuite], [twin, wTwin]];
    const counts = [5, 2, 3];
    const guests = [2, 4, 2];
    const beds = ['大床1.8m', '大床1.8m+榻榻米', '双床1.2m'];
    const areas = [32, 48, 26];
    const floors = ['2-4层', '1-2层', '2-3层'];

    for (let j = 0; j < 3; j++) {
      const [rtR] = await conn.execute(
        `INSERT INTO lodging_room_type (homestay_id, name, max_guests, room_count, bed_type, area_sqm, floor, has_window, base_price, weekend_price, description, images, facilities, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
        [homestayId, ROOM_TYPES[i][j], guests[j], counts[j], beds[j], areas[j], floors[j],
         prices[j][0], prices[j][1],
         `${ROOM_TYPES[i][j]} - 独立卫浴，特色装饰`,
         JSON.stringify(['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=600']),
         JSON.stringify(['WiFi', '空调', '热水淋浴', '吹风机']), j]
      );
      const rtId = (rtR as any).insertId;
      const batch: any[] = [];
      for (let d = 0; d < 90; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() + d);
        const dateStr = date.toISOString().split('T')[0];
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const price = isWeekend ? prices[j][1] : prices[j][0];
        batch.push(homestayId, rtId, dateStr, counts[j], price, 1);
        calCount++;
      }
      await conn.execute(
        `INSERT INTO lodging_room_calendar (homestay_id, room_type_id, date, available_count, price, status) VALUES ${Array.from({length: 90}, () => '(?, ?, ?, ?, ?, ?)').join(', ')}`,
        batch
      );
    }

    // 图片
    for (const img of [[h.minPrice > 350 ? 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800' : 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800', 0, 1], ['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=600', 1, 2], ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 2, 3]]) {
      await conn.execute(`INSERT INTO lodging_homestay_image (homestay_id, url, sort_order, type) VALUES (?, ?, ?, ?)`, [homestayId, img[0], img[1], img[2]]);
    }
    // 设施
    for (const f of [['免费WiFi', 'wifi', '网络'], ['免费停车', 'car', '交通'], ['当地特色早餐', 'coffee', '餐饮'], ['观景露台', 'eye', '景观'], ['24小时热水', 'water', '卫浴'], ['行李寄存', 'box', '服务']]) {
      await conn.execute(`INSERT INTO lodging_homestay_facility (homestay_id, name, icon, category) VALUES (?, ?, ?, ?)`, [homestayId, f[0], f[1], f[2]]);
    }
    // 入住规则
    await conn.execute(
      `INSERT INTO lodging_homestay_checkin_rule (homestay_id, check_in_time, check_out_time, require_id_card, accept_pets, cancellation_policy) VALUES (?, '14:00', '12:00', 1, ?, ?)`,
      [homestayId, i % 2 === 0 ? 1 : 0, i % 2 === 0 ? '入住前3天免费取消' : '入住前2天免费取消']
    );

    console.log(`🏠 [${i + 1}/12] ${h.name} (${h.city}${h.district})`);
  }

  await conn.end();
  console.log(`\n✅ 12家民宿补充完成！(${calCount}条房态日历)`);
}

seed().catch(err => { console.error('❌ 失败:', err.message); process.exit(1); });
