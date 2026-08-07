import mysql from 'mysql2/promise';

async function seed() {
  const c = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'wudong_lodging',
  });

  // 获取所有已上架民宿
  const [homestays] = await c.execute('SELECT id, name, merchant_id FROM lodging_homestay WHERE is_deleted=0 AND status=1 LIMIT 15') as any;

  const users = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const reviews: any[] = [];

  // 为每个民宿生成 3-6 条评价
  for (const hs of homestays) {
    const count = Math.floor(Math.random() * 4) + 3; // 3-6条
    for (let i = 0; i < count; i++) {
      const rating = Math.random() > 0.7 ? 5 : (Math.random() > 0.4 ? 4 : (Math.random() > 0.2 ? 3 : 2));
      const contents = [
        '房间很干净，苗族特色装饰很有味道，推开窗就能看到梯田，非常棒的体验！',
        '民宿主人热情好客，给我们介绍了很多当地的风俗。苗家饭菜好吃到停不下来。',
        '环境太好了，晚上安静得只能听到虫鸣。是城市里完全感受不到的宁静。',
        '房间设施齐全，热水很足，床品舒适。关键是风景太美了，强烈推荐！',
        '带着家人来的，老人和孩子都很喜欢。房间空间够大，小朋友在院子里玩得很开心。',
        '第二次入住了，每次都有不一样的体验。这次参加了蜡染体验课，太有趣了。',
        '地理位置很方便，步行就到景区入口。民宿的早餐是当地的米粉，味道正宗。',
        '装修风格很有苗族特色，拍照特别出片。老板帮忙联系的包车价格也很合理。',
        '整体还行，就是山路有点难开。建议来的朋友提前和老板确认路线。',
        '性价比很高，这个价位能有这样的住宿环境很满意了。下次还会再来。',
      ];
      const imagesArr = [
        ['https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=400'],
        ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400'],
        [],
        ['https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=400'],
        [],
        ['https://images.unsplash.com/photo-1540541338287-41700207dee6?w=400', 'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=400', 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400'],
      ];

      const content = contents[Math.floor(Math.random() * contents.length)];
      const images = imagesArr[Math.floor(Math.random() * imagesArr.length)];
      const userId = users[Math.floor(Math.random() * users.length)];

      reviews.push([userId, hs.id, Math.floor(Math.random() * 1000) + 100, rating, content, JSON.stringify(images)]);
    }
  }

  // 批量插入
  for (const r of reviews) {
    await c.execute(
      'INSERT INTO lodging_homestay_review (user_id, homestay_id, order_id, rating, content, images, status) VALUES (?, ?, ?, ?, ?, ?, 1)',
      r
    );
  }

  console.log(`✅ ${reviews.length}条评价已生成 (${homestays.length}家民宿)`);

  // 为部分评价添加商家回复
  const [allReviews] = await c.execute('SELECT id FROM lodging_homestay_review WHERE is_deleted=0 LIMIT 30') as any;
  let replyCount = 0;
  for (const r of allReviews.slice(0, 20)) {
    const replies = [
      '感谢您的好评！欢迎下次再来，我们准备了新的苗绣体验活动。',
      '很高兴您和家人在我们这里度过愉快的时光，期待再次相见！',
      '谢谢您的宝贵意见，山路问题我们已向村里反映，会逐步改善。',
      '您的满意是我们最大的动力，我们会继续努力提供更好的服务。',
    ];
    await c.execute('UPDATE lodging_homestay_review SET merchant_reply = ?, merchant_reply_time = NOW() WHERE id = ?',
      [replies[Math.floor(Math.random() * replies.length)], r.id]);
    replyCount++;
  }

  // 更新民宿评分
  const [allHs] = await c.execute('SELECT id FROM lodging_homestay WHERE is_deleted=0 AND status=1') as any;
  for (const hs of allHs) {
    const [avgR] = await c.execute(
      'SELECT AVG(rating) as avg, COUNT(*) as cnt FROM lodging_homestay_review WHERE homestay_id=? AND is_deleted=0 AND status=1', [hs.id]
    ) as any;
    await c.execute('UPDATE lodging_homestay SET avg_rating=?, review_count=? WHERE id=?',
      [Math.round((Number(avgR[0].avg) || 0) * 10) / 10, avgR[0].cnt, hs.id]);
  }
  console.log(`✅ ${replyCount}条商家回复 + 评分已更新`);

  await c.end();
}
seed().catch(e => { console.error('❌', e.message); process.exit(1); });
