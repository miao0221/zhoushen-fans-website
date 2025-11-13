/**
 * 登录状态管理模块
 * 负责统一管理用户认证状态、界面更新和事件处理
 */

class AuthStatus {
  /**
   * 构造函数
   */
  constructor() {
    // 当前用户信息
    this.currentUser = null;
    
    // 登录状态
    this.isLoggedIn = false;
    
    // 事件监听器
    this.events = {};
    
    // API基础URL
    this.baseURL = 'http://localhost:3000';
    
    // 初始化
    this.init();
  }
  
  /**
   * 初始化认证状态管理器
   */
  init() {
    // 页面加载时检查登录状态
    this.check();
  }
  
  /**
   * 检查登录状态
   * @param {boolean} validateToken - 是否验证token有效性
   * @returns {Promise<Object>} 登录状态对象
   */
  async check(validateToken = true) {
    try {
      // 从localStorage获取token和用户信息
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      
      // 如果没有token或用户信息，认为未登录
      if (!token || !userStr) {
        this.isLoggedIn = false;
        this.currentUser = null;
        this.emit('statusChange', { isLoggedIn: false, user: null, token: null });
        return { isLoggedIn: false, user: null, token: null };
      }
      
      // 解析用户信息
      let user;
      try {
        user = JSON.parse(userStr);
      } catch (e) {
        console.error('解析用户信息失败:', e);
        this.isLoggedIn = false;
        this.currentUser = null;
        this.emit('statusChange', { isLoggedIn: false, user: null, token: null });
        return { isLoggedIn: false, user: null, token: null };
      }
      
      // 如果不需要验证token有效性，直接返回存储的信息
      if (!validateToken) {
        this.isLoggedIn = true;
        this.currentUser = user;
        this.emit('statusChange', { isLoggedIn: true, user, token });
        return { isLoggedIn: true, user, token };
      }
      
      // 验证token有效性
      try {
        const response = await fetch(`${this.baseURL}/api/auth/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.status === 'success' && data.user) {
          // token有效，更新用户信息
          this.isLoggedIn = true;
          this.currentUser = data.user;
          // 更新localStorage中的用户信息
          localStorage.setItem('user', JSON.stringify(data.user));
          this.emit('statusChange', { isLoggedIn: true, user: data.user, token });
          return { isLoggedIn: true, user: data.user, token };
        } else {
          // token无效，清除本地存储
          this.clear();
          this.emit('statusChange', { isLoggedIn: false, user: null, token: null });
          return { isLoggedIn: false, user: null, token: null };
        }
      } catch (error) {
        console.error('验证token时出错:', error);
        // 网络错误等情况下，假设token仍然有效（使用本地存储的信息）
        this.isLoggedIn = true;
        this.currentUser = user;
        this.emit('statusChange', { isLoggedIn: true, user, token });
        return { isLoggedIn: true, user, token };
      }
    } catch (error) {
      console.error('检查登录状态时出错:', error);
      this.isLoggedIn = false;
      this.currentUser = null;
      this.emit('statusChange', { isLoggedIn: false, user: null, token: null });
      return { isLoggedIn: false, user: null, token: null };
    }
  }
  
  /**
   * 更新用户界面
   * @param {Object} status - 登录状态对象
   */
  updateUI(status = null) {
    // 如果没有提供状态，则使用当前状态
    const authStatus = status || { isLoggedIn: this.isLoggedIn, user: this.currentUser };
    
    // 查找相关的DOM元素
    const authButtons = document.querySelector('.auth-buttons');
    const userInfo = document.querySelector('.user-info');
    const welcomeText = document.getElementById('welcomeText');
    
    if (authStatus.isLoggedIn && authStatus.user && authButtons && userInfo && welcomeText) {
      // 用户已登录，显示用户信息
      authButtons.style.display = 'none';
      userInfo.style.display = 'flex';
      welcomeText.textContent = `欢迎，${authStatus.user.username}`;
    } else if (authButtons && userInfo) {
      // 用户未登录，显示登录/注册按钮
      authButtons.style.display = 'block';
      userInfo.style.display = 'none';
    }
    
    // 触发自定义回调函数
    this.emit('uiUpdated', authStatus);
  }
  
  /**
   * 登录成功后的状态保存和界面更新
   * @param {string} token - JWT token
   * @param {Object} user - 用户信息
   */
  login(token, user) {
    // 保存到localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    // 更新内部状态
    this.isLoggedIn = true;
    this.currentUser = user;
    
    // 更新界面
    this.updateUI({ isLoggedIn: true, user, token });
    
    // 触发登录事件
    this.emit('login', { token, user });
    this.emit('statusChange', { isLoggedIn: true, user, token });
  }
  
  /**
   * 退出登录的状态清理
   */
  logout() {
    // 清除localStorage中的认证信息
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // 更新内部状态
    this.isLoggedIn = false;
    this.currentUser = null;
    
    // 更新界面
    this.updateUI({ isLoggedIn: false, user: null, token: null });
    
    // 触发退出事件
    this.emit('logout');
    this.emit('statusChange', { isLoggedIn: false, user: null, token: null });
    
    // 跳转到首页（可选）
    // window.location.href = 'index.html';
  }
  
  /**
   * 清理认证状态（不触发界面更新）
   */
  clear() {
    // 清除localStorage中的认证信息
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // 更新内部状态
    this.isLoggedIn = false;
    this.currentUser = null;
  }
  
  /**
   * 事件监听方法
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   */
  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }
  
  /**
   * 事件触发方法
   * @param {string} event - 事件名称
   * @param {any} data - 传递给回调函数的数据
   */
  emit(event, data) {
    if (this.events[event]) {
      this.events[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`执行${event}事件回调时出错:`, error);
        }
      });
    }
  }
  
  /**
   * 获取认证头部信息
   * @returns {Object} 包含Authorization头部的对象
   */
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
}

// 创建全局单例实例
const authStatus = new AuthStatus();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  // 监听状态变化事件，自动更新UI
  authStatus.on('statusChange', (status) => {
    authStatus.updateUI(status);
  });
  
  // 如果有其他模块需要在状态更新时执行操作，可以在这里添加
  // 例如：更新收藏按钮状态、获取用户特定数据等
});

// 导出类和实例
// 如果在模块化环境中使用，可以取消下面的注释
// export { AuthStatus, authStatus };
// export default authStatus;