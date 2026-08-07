import mysql from 'mysql2/promise';

async function seed() {
  const c = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'wudong_lodging',
  });

  // 待审核 5 家 (status=0)
  const pending = [
    { mid: 2, name: '丹寨万达小镇苗韵民宿', city: '黔东南苗族侗族自治州', district: '丹寨县', village: '龙泉镇', address: '万达小镇风情街3号', lng: 108.1234, lat: 26.2345, desc: '位于丹寨万达小镇核心区，融合苗族非遗与现代度假体验。楼下就是蜡染、古法造纸、鸟笼编制等非遗工坊，沉浸式感受苗族手工艺之美。', price: 298, rating: 4.5, reviews: 67, img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800' },
    { mid: 3, name: '赤水竹海熊猫客栈', city: '遵义市', district: '赤水市', village: '大同镇', address: '竹海国家森林公园入口旁', lng: 105.789, lat: 28.4567, desc: '赤水竹海深处的竹林客栈，四周百万亩楠竹林环绕。全竹结构建筑，竹香弥漫每个房间。距中国丹霞赤水世界自然遗产仅10分钟车程。', price: 268, rating: 4.3, reviews: 34, img: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800' },
    { mid: 4, name: '百里杜鹃花海民宿', city: '毕节市', district: '大方县', village: '普底乡', address: '百里杜鹃景区西门1号', lng: 105.9012, lat: 27.1234, desc: '每年三月至五月，窗外即是绵延百里的杜鹃花海。彝族风情主题民宿，花季提供专业赏花向导服务。彝家坨坨肉和荞麦酒是招牌美食。', price: 388, rating: 4.6, reviews: 89, img: 'https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=800' },
    { mid: 1, name: '织金洞喀斯特洞穴民宿', city: '毕节市', district: '织金县', village: '官寨乡', address: '织金洞景区游客中心旁', lng: 105.8976, lat: 26.7654, desc: '毗邻中国最美溶洞——织金洞。民宿融入喀斯特洞穴元素，部分墙体保留天然钟乳石纹理。地下河暗流声伴你入眠，独特的洞穴主题住宿体验。', price: 328, rating: 4.4, reviews: 56, img: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800' },
    { mid: 5, name: '草海黑颈鹤观鸟木屋', city: '毕节市', district: '威宁彝族回族苗族自治县', village: '草海镇', address: '草海国家级自然保护区观鸟台旁', lng: 104.2789, lat: 26.8567, desc: '中国三大高原淡水湖之一——草海湖畔。冬季数千只黑颈鹤在此越冬，木屋露台是最佳观鸟点。夏季则是满湖荷花，清凉避暑胜地。', price: 258, rating: 4.2, reviews: 23, img: 'https://images.unsplash.com/photo-1439853949127-fa647821eba0?w=800' },
  ];

  // 已驳回 4 家 (status=2) 含驳回原因
  const rejected = [
    { mid: 5, name: '牂牁江野钓帐篷营地', city: '六盘水市', district: '六枝特区', village: '牂牁镇', address: '牂牁江湖畔钓场旁', desc: '违规搭建帐篷住宿，缺乏固定建筑。安全设施不达标，无消防通道及灭火设备。需改建为固定建筑后重新提交审核。', price: 258, rating: 3.8, reviews: 12, img: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800' },
    { mid: 1, name: '韭菜坪云端集装箱酒店', city: '毕节市', district: '赫章县', village: '珠市乡', address: '韭菜坪景区山顶停车场旁', desc: '集装箱改造建筑，消防验收未通过。缺少紧急疏散通道，建筑材料防火等级不达标。请按消防要求整改后重新提交。', price: 198, rating: 3.5, reviews: 8, img: 'https://images.unsplash.com/photo-1518780664697-55e3ad511233?w=800' },
    { mid: 2, name: '乌江源房车露营基地', city: '毕节市', district: '黔西县', village: '新仁乡', address: '乌江源百里画廊化屋基码头', desc: '房车营地不符合民宿定义标准，缺乏固定住宿设施。化屋基码头区域属于水源保护地，需提供环评报告。建议变更为户外营地资质。', price: 188, rating: 3.2, reviews: 5, img: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800' },
    { mid: 3, name: '奢香古镇地下室客栈', city: '毕节市', district: '大方县', village: '慕俄格街道', address: '奢香古镇地下商业街B1层', desc: '地下空间通风采光不达标，无自然通风窗。房间湿度超标，存在霉菌问题。地下建筑不符合民宿消防安全规范，不予通过。', price: 128, rating: 2.8, reviews: 3, img: 'https://images.unsplash.com/photo-1598928506311-c55ezz97b6f6?w=800' },
  ];

  for (const h of pending) {
    const [r] = await c.execute(
      `INSERT INTO lodging_homestay (merchant_id,name,province,city,district,village,address,longitude,latitude,description,status,min_price,cover_image,avg_rating,review_count)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [h.mid, h.name, '贵州省', h.city, h.district, h.village, h.address, h.lng, h.lat, h.desc, 0, h.price, h.img, h.rating, h.reviews]
    );
    const hid = (r as any).insertId;
    await seedHomestayExtras(c, hid, h.price);
    console.log(`🟡 待审核: ${h.name} (id=${hid})`);
  }

  for (const h of rejected) {
    const [r] = await c.execute(
      `INSERT INTO lodging_homestay (merchant_id,name,province,city,district,village,address,longitude,latitude,description,status,min_price,cover_image,avg_rating,review_count,audit_remark)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [h.mid, h.name, '贵州省', h.city, h.district, h.village, h.address, 0, 0, h.desc, 2, h.price, h.img, h.rating, h.reviews, h.desc]
    );
    const hid = (r as any).insertId;
    await seedHomestayExtras(c, hid, h.price);
    console.log(`🔴 已驳回: ${h.name} (id=${hid})`);
  }

  await c.end();
  console.log('\n✅ 待审核5家 + 已驳回4家 = 共9家');
}

async function seedHomestayExtras(c: any, homestayId: number, basePrice: number) {
  const [rt] = await c.execute(
    'INSERT INTO lodging_room_type (homestay_id,name,max_guests,room_count,bed_type,area_sqm,floor,base_price,weekend_price) VALUES (?,?,?,?,?,?,?,?,?)',
    [homestayId, '舒适大床房', 2, 5, '大床1.8m', 30, '2-3层', basePrice, Math.round(basePrice * 1.3)]
  );
  const rtid = (rt as any).insertId;
  const batch: any[] = [];
  for (let d = 0; d < 90; d++) {
    const dt = new Date(); dt.setDate(dt.getDate() + d);
    const ds = dt.toISOString().split('T')[0];
    const we = dt.getDay() === 0 || dt.getDay() === 6;
    batch.push(homestayId, rtid, ds, 5, we ? Math.round(basePrice * 1.3) : basePrice, 1);
  }
  await c.execute(
    'INSERT INTO lodging_room_calendar (homestay_id,room_type_id,date,available_count,price,status) VALUES ' +
    Array.from({ length: 90 }, () => '(?,?,?,?,?,?)').join(','), batch
  );
  await c.execute('INSERT INTO lodging_homestay_image (homestay_id,url,sort_order,type) VALUES (?,?,0,1)', [homestayId, '']);
  await c.execute('INSERT INTO lodging_homestay_facility (homestay_id,name,category) VALUES (?,?,?)', [homestayId, 'WiFi', '网络']);
  await c.execute('INSERT INTO lodging_homestay_checkin_rule (homestay_id) VALUES (?)', [homestayId]);
}

seed().catch(e => { console.error('❌', e.message); process.exit(1); });
