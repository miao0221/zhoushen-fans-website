// 引入express和cors模块
const express = require('express');
const cors = require('cors');

// 创建express应用实例
const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 引入用户认证路由
const authRoutes = require('./routes/auth');
// 引入收藏功能路由
const favoritesRoutes = require('./routes/favorites');

// 使用用户认证路由
app.use('/api/auth', authRoutes);
// 使用收藏功能路由
app.use('/api/favorites', favoritesRoutes);

// 定义端口号常量
const PORT = 3000;

// 模拟作品数据
const worksData = [
  {
    id: '1',
    title: '大鱼',
    type: 'music',
    description: '动画电影《大鱼海棠》印象曲',
    coverUrl: '/images/dayu.jpg',
    releaseDate: '2016-05-20',
    duration: '4:25'
  },
  {
    id: '2',
    title: '光亮',
    type: 'music',
    description: '电视剧《斛珠夫人》片头曲',
    coverUrl: '/images/guangliang.jpg',
    releaseDate: '2021-11-02',
    duration: '4:15'
  },
  {
    id: '3',
    title: '茧',
    type: 'music',
    description: '电影《司藤》主题曲',
    coverUrl: '/images/jian.jpg',
    releaseDate: '2021-03-15',
    duration: '3:45'
  },
  {
    id: '4',
    title: '可梦',
    type: 'music',
    description: '王者荣耀·世冠限定皮肤主题曲',
    coverUrl: '/images/kemeng.jpg',
    releaseDate: '2021-08-03',
    duration: '3:30'
  },
  {
    id: '5',
    title: '繁星璀璨的天空',
    type: 'music',
    description: '电视剧《光荣与梦想》致敬曲',
    coverUrl: '/images/fanxing.jpg',
    releaseDate: '2021-06-09',
    duration: '4:20'
  },
  {
    id: '6',
    title: '周深《光亮》MV',
    type: 'video',
    description: '《斛珠夫人》片头曲，周深倾情演绎',
    coverUrl: '/images/guangliang_mv.jpg',
    releaseDate: '2021-11-02',
    duration: '5:20'
  },
  {
    id: '7',
    title: '周深现场演唱《大鱼》',
    type: 'video',
    description: '国家大剧院精彩现场，空灵嗓音震撼人心',
    coverUrl: '/images/dayu_live.jpg',
    releaseDate: '2017-01-15',
    duration: '6:10'
  },
  {
    id: '8',
    title: '周深《和光同尘》',
    type: 'video',
    description: '《大明风华》片尾曲，温暖治愈的歌声',
    coverUrl: '/images/heguang.jpg',
    releaseDate: '2020-01-01',
    duration: '4:55'
  }
];

app.get('/', (req, res) => {
  res.send('周深粉丝网站后端服务运行中');
});

app.get('/health', (req, res) => {
  res.json({status: "ok", message: "服务正常"});
});

/**
 * 获取所有作品列表
 * 处理GET请求到"/api/works"路径
 * 返回包含所有作品的JSON数组
 */
app.get('/api/works', (req, res) => {
  try {
    // 返回所有作品数据
    res.json(worksData);
  } catch (error) {
    // 错误处理：如果处理过程中出错，则记录错误日志并返回错误信息
    console.error('获取作品列表出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

/**
 * 获取音乐作品列表
 * 处理GET请求到"/api/works/music"路径
 * 返回包含所有音乐作品的JSON数组
 */
app.get('/api/works/music', (req, res) => {
  try {
    // 筛选出类型为music的作品
    const musicWorks = worksData.filter(work => work.type === 'music');
    res.json(musicWorks);
  } catch (error) {
    // 错误处理：如果处理过程中出错，则记录错误日志并返回错误信息
    console.error('获取音乐作品列表出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

/**
 * 获取视频作品列表
 * 处理GET请求到"/api/works/video"路径
 * 返回包含所有视频作品的JSON数组
 */
app.get('/api/works/video', (req, res) => {
  try {
    // 筛选出类型为video的作品
    const videoWorks = worksData.filter(work => work.type === 'video');
    res.json(videoWorks);
  } catch (error) {
    // 错误处理：如果处理过程中出错，则记录错误日志并返回错误信息
    console.error('获取视频作品列表出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

/**
 * 根据ID获取单个作品详情
 * 处理GET请求到"/api/works/:id"路径
 * 返回指定ID的作品对象，如果作品不存在则返回404错误
 */
app.get('/api/works/:id', (req, res) => {
  try {
    // 从请求参数中获取作品ID
    const workId = req.params.id;
    
    // 根据ID查找作品
    const work = worksData.find(item => item.id === workId);
    
    // 如果找到作品，则返回该作品信息
    if (work) {
      res.json(work);
    } else {
      // 如果未找到作品，则返回404错误
      res.status(404).json({ status: 'error', message: '作品不存在' });
    }
  } catch (error) {
    // 错误处理：如果处理过程中出错，则记录错误日志并返回错误信息
    console.error('获取作品详情出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`周深粉丝网站后端服务器已启动在端口${PORT}`);
});