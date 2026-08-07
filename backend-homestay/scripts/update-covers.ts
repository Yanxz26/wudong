/**
 * 更新所有民宿封面为唯一图片
 */
import mysql from 'mysql2/promise';

const DB = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'wudong_lodging',
};

// 33家民宿唯一封面图（贵州苗寨/侗寨/山水主题）
const COVERS: [number, string][] = [
  [1, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'],   // 乌东苗寨观景
  [2, 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'],   // 千户苗寨山水间
  [3, 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800'],   // 加榜梯田云端
  [4, 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800'],   // 肇兴侗寨鼓楼
  [5, 'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800'],   // 镇远古城河畔
  [6, 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800'],   // 黄果树瀑布山居
  [7, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'],   // 梵净山云舍
  [8, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800'],   // 荔波小七孔
  [9, 'https://images.unsplash.com/photo-1582610116397-edb318620f90?w=800'],   // 青岩古镇时光里
  [10, 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=800'],  // 万峰林布依
  [11, 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=800'],  // 岜沙苗寨枪手
  [12, 'https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?w=800'],  // 马岭河峡谷
  [13, 'https://images.unsplash.com/photo-1444090542259-0af8fa96557e?w=800'],  // 雷公山云顶茶园
  [14, 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800'],  // 黎平侗乡山居
  [15, 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800'],  // 镇远青龙洞
  [16, 'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?w=800'],  // 龙宫喀斯特
  [17, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'],  // 旧州古镇屯堡
  [18, 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800'],  // 格凸河蜘蛛人
  [19, 'https://images.unsplash.com/photo-1540202404-a2f29016b523?w=800'],  // 紫云苗王山寨
  [20, 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800'],  // 天河潭水韵
  [21, 'https://images.unsplash.com/photo-1493514789931-586cb221d7a7?w=800'],  // 修文阳明书院
  [22, 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=800'],  // 修文苏格兰牧场
  [23, 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800'],  // 石阡温泉养生
  [24, 'https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=800'],  // 石阡苔茶茶山
  [25, 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'],  // 沿河乌江画廊
  [26, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'],  // 沿河乌江悬崖
  [27, 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800'],  // 平塘天眼
  [28, 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800'],  // 平塘天空之桥
  [29, 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800'],  // 茂兰原始森林
  [30, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'],  // 晴隆二十四道拐 (用山景)
  [31, 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800'],  // 晴隆阿妹戚托
  [32, 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800'],  // 贞丰双乳峰
  [33, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800'],  // 贞丰三岔河
];

async function run() {
  const conn = await mysql.createConnection(DB);
  for (const [id, url] of COVERS) {
    await conn.execute('UPDATE lodging_homestay SET cover_image = ? WHERE id = ?', [url, id]);
  }
  console.log(`✅ ${COVERS.length}家民宿封面已更新`);
  await conn.end();
}
run().catch(e => { console.error(e.message); process.exit(1); });
