const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 创建路由实例
const router = express.Router();

// JWT密钥
const JWT_SECRET = 'shenshen_website_secret_key';
// JWT过期时间（7天）
const JWT_EXPIRES_IN = '7d';

// 模拟用户数据库
let users = [];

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

// 检查用户名或邮箱是否已存在
const checkUserExists = (username, email) => {
  return users.find(user => user.username === username || user.email === email);
};

// 根据用户名或邮箱查找用户
const findUserByUsernameOrEmail = (identifier) => {
  return users.find(user => user.username === identifier || user.email === identifier);
};

// 根据用户ID查找用户
const findUserById = (id) => {
  return users.find(user => user.id === id);
};

// 用户注册接口
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 检查必需字段
    if (!username || !email || !password) {
      return res.status(400).json({ 
        status: 'error', 
        message: '用户名、邮箱和密码都是必填项' 
      });
    }

    // 检查用户名或邮箱是否已存在
    if (checkUserExists(username, email)) {
      return res.status(409).json({ 
        status: 'error', 
        message: '用户名或邮箱已存在' 
      });
    }

    // 检查密码长度
    if (password.length < 6) {
      return res.status(400).json({ 
        status: 'error', 
        message: '密码长度至少为6位' 
      });
    }

    // 加密密码
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 创建新用户
    const newUser = {
      id: String(users.length + 1),
      username,
      email,
      password_hash: hashedPassword,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // 保存用户到数据库（模拟）
    users.push(newUser);

    // 返回成功响应（不包含密码哈希）
    const { password_hash, ...userWithoutPassword } = newUser;
    res.status(201).json({ 
      status: 'success', 
      message: '用户注册成功', 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error('用户注册出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 用户登录接口
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // 检查必需字段
    if (!identifier || !password) {
      return res.status(400).json({ 
        status: 'error', 
        message: '用户名/邮箱和密码都是必填项' 
      });
    }

    // 查找用户
    const user = findUserByUsernameOrEmail(identifier);
    if (!user) {
      return res.status(401).json({ 
        status: 'error', 
        message: '用户名/邮箱或密码错误' 
      });
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        status: 'error', 
        message: '用户名/邮箱或密码错误' 
      });
    }

    // 生成JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email }, 
      JWT_SECRET, 
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 返回用户信息和token
    const { password_hash, ...userWithoutPassword } = user;
    res.json({ 
      status: 'success', 
      message: '登录成功', 
      user: userWithoutPassword, 
      token 
    });
  } catch (error) {
    console.error('用户登录出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 获取当前用户信息
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        status: 'error', 
        message: '用户不存在' 
      });
    }

    const { password_hash, ...userWithoutPassword } = user;
    res.json({ 
      status: 'success', 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error('获取用户信息出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

// 修改密码接口
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    // 检查必需字段
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ 
        status: 'error', 
        message: '旧密码和新密码都是必填项' 
      });
    }

    // 检查新密码长度
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        status: 'error', 
        message: '新密码长度至少为6位' 
      });
    }

    // 查找用户
    const user = findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        status: 'error', 
        message: '用户不存在' 
      });
    }

    // 验证旧密码
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isOldPasswordValid) {
      return res.status(401).json({ 
        status: 'error', 
        message: '旧密码错误' 
      });
    }

    // 更新密码
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);
    user.password_hash = hashedNewPassword;
    user.updated_at = new Date().toISOString();

    res.json({ 
      status: 'success', 
      message: '密码修改成功' 
    });
  } catch (error) {
    console.error('修改密码出错:', error);
    res.status(500).json({ status: 'error', message: '服务器内部错误' });
  }
});

module.exports = router;