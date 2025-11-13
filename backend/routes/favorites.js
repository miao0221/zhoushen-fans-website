const express = require('express');
const jwt = require('jsonwebtoken');

// 创建路由实例
const router = express.Router();

// JWT密钥（与auth.js中保持一致）
const JWT_SECRET = 'shenshen_website_secret_key';

// 模拟作品数据（与server.js中保持一致）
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

// 模拟收藏数据库
let favorites = [];

// 认证中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ status: 'error', message: '缺少访问令牌' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ status: 'error', message: '令牌无效' });
    }
    req.user = user;
    next();
  });
};

// 根据作品ID查找作品
const findWorkById = (id) => {
  return worksData.find(work => work.id === id);
};

// 检查用户是否已收藏指定作品
const isWorkFavorited = (userId, workId) => {
  return favorites.some(fav => fav.user_id === userId && fav.work_id === workId);
};

// 收藏作品接口
router.post('/', authenticateToken, (req, res) => {
  try {
    const { work_id } = req.body;
    const userId = req.user.id;

    // 检查必需字段
    if (!work_id) {
      return res.status(400).json({
        status: 'error',
        message: '作品ID是必填项'
      });
    }

    // 检查作品是否存在
    const work = findWorkById(work_id);
    if (!work) {
      return res.status(404).json({
        status: 'error',
        message: '作品不存在'
      });
    }

    // 检查是否已经收藏
    if (isWorkFavorited(userId, work_id)) {
      return res.status(409).json({
        status: 'error',
        message: '该作品已在收藏夹中'
      });
    }

    // 添加收藏
    const newFavorite = {
      id: String(favorites.length + 1),
      user_id: userId,
      work_id: work_id,
      created_at: new Date().toISOString()
    };

    favorites.push(newFavorite);

    res.status(201).json({
      status: 'success',
      message: '作品收藏成功',
      favorite: newFavorite
    });
  } catch (error) {
    console.error('收藏作品出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 取消收藏接口
router.delete('/:work_id', authenticateToken, (req, res) => {
  try {
    const workId = req.params.work_id;
    const userId = req.user.id;

    // 检查作品是否存在
    const work = findWorkById(workId);
    if (!work) {
      return res.status(404).json({
        status: 'error',
        message: '作品不存在'
      });
    }

    // 查找收藏记录
    const favoriteIndex = favorites.findIndex(fav => fav.user_id === userId && fav.work_id === workId);
    if (favoriteIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: '该作品不在您的收藏夹中'
      });
    }

    // 删除收藏记录
    const deletedFavorite = favorites.splice(favoriteIndex, 1)[0];

    res.json({
      status: 'success',
      message: '取消收藏成功',
      favorite: deletedFavorite
    });
  } catch (error) {
    console.error('取消收藏出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 获取用户收藏列表
router.get('/', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 获取用户收藏的作品ID列表
    const userFavorites = favorites.filter(fav => fav.user_id === userId);
    
    // 获取收藏的作品详细信息
    const favoriteWorks = userFavorites
      .map(fav => {
        const work = findWorkById(fav.work_id);
        return work ? { ...work, favorite_id: fav.id, favorite_created_at: fav.created_at } : null;
      })
      .filter(work => work !== null); // 过滤掉找不到的作品

    // 分页处理
    const paginatedWorks = favoriteWorks.slice(offset, offset + limit);

    res.json({
      status: 'success',
      data: paginatedWorks,
      pagination: {
        page: page,
        limit: limit,
        total: favoriteWorks.length,
        hasMore: offset + limit < favoriteWorks.length
      }
    });
  } catch (error) {
    console.error('获取收藏列表出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 检查收藏状态接口
router.get('/check/:work_id', authenticateToken, (req, res) => {
  try {
    const workId = req.params.work_id;
    const userId = req.user.id;

    // 检查作品是否存在
    const work = findWorkById(workId);
    if (!work) {
      return res.status(404).json({
        status: 'error',
        message: '作品不存在'
      });
    }

    // 检查收藏状态
    const isFavorited = isWorkFavorited(userId, workId);

    res.json({
      status: 'success',
      data: {
        work_id: workId,
        is_favorited: isFavorited
      }
    });
  } catch (error) {
    console.error('检查收藏状态出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

module.exports = router;