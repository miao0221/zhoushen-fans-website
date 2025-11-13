/**
 * Supabase认证模块
 * 使用Supabase Auth替换原有的localStorage认证方案
 */

class SupabaseAuth {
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
    
    // Supabase客户端实例（从全局获取）
    this.supabase = null;
    
    // 订阅认证状态变化
    this.authStateSubscription = null;
    
    // 初始化
    this.init();
  }
  
  /**
   * 初始化认证管理器
   */
  async init() {
    try {
      // 确保Supabase客户端已初始化
      if (typeof window.initializeSupabase === 'function') {
        await window.initializeSupabase();
        this.supabase = window.getSupabase();
      } else if (window.supabaseClient) {
        this.supabase = window.supabaseClient;
      } else {
        console.error('Supabase客户端未初始化');
        return;
      }
      
      // 订阅认证状态变化
      this.authStateSubscription = this.supabase.auth.onAuthStateChange((event, session) => {
        console.log('认证状态变化:', event, session);
        this.handleAuthStateChange(event, session);
      });
      
      // 检查当前会话
      await this.checkSession();
    } catch (error) {
      console.error('初始化Supabase认证失败:', error);
    }
  }
  
  /**
   * 处理认证状态变化
   * @param {string} event - 事件类型
   * @param {Object} session - 会话信息
   */
  handleAuthStateChange(event, session) {
    switch (event) {
      case 'SIGNED_IN':
        this.isLoggedIn = true;
        this.currentUser = session?.user || null;
        // 可选：保存用户基本信息到localStorage用于快速显示
        if (this.currentUser) {
          localStorage.setItem('supabase_user', JSON.stringify({
            id: this.currentUser.id,
            email: this.currentUser.email
          }));
        }
        this.emit('statusChange', { isLoggedIn: true, user: this.currentUser });
        this.emit('login', { user: this.currentUser });
        break;
        
      case 'SIGNED_OUT':
        this.isLoggedIn = false;
        this.currentUser = null;
        // 清除localStorage中的用户信息
        localStorage.removeItem('supabase_user');
        this.emit('statusChange', { isLoggedIn: false, user: null });
        this.emit('logout');
        break;
        
      case 'TOKEN_REFRESHED':
        // Token刷新，更新用户信息
        this.currentUser = session?.user || null;
        this.emit('statusChange', { isLoggedIn: this.isLoggedIn, user: this.currentUser });
        break;
        
      case 'USER_UPDATED':
        // 用户信息更新
        this.currentUser = session?.user || null;
        this.emit('statusChange', { isLoggedIn: this.isLoggedIn, user: this.currentUser });
        break;
        
      default:
        console.log('其他认证事件:', event);
    }
  }
  
  /**
   * 检查当前会话
   * @returns {Object} 包含登录状态和用户信息的对象
   */
  async checkSession() {
    try {
      const { data: { session }, error } = await this.supabase.auth.getSession();
      
      if (error) {
        console.error('检查会话失败:', error);
        // 确保状态同步
        this.isLoggedIn = false;
        this.currentUser = null;
        return { isLoggedIn: false, user: null };
      }
      
      if (session) {
        this.isLoggedIn = true;
        this.currentUser = session.user;
        // 可选：保存用户基本信息到localStorage用于快速显示
        if (this.currentUser) {
          localStorage.setItem('supabase_user', JSON.stringify({
            id: this.currentUser.id,
            email: this.currentUser.email
          }));
        }
        this.emit('statusChange', { isLoggedIn: true, user: this.currentUser });
      } else {
        this.isLoggedIn = false;
        this.currentUser = null;
        localStorage.removeItem('supabase_user');
        this.emit('statusChange', { isLoggedIn: false, user: null });
      }
      
      // 确保返回一致的响应格式
      return {
        success: true,
        isLoggedIn: this.isLoggedIn,
        user: this.currentUser
      };
    } catch (error) {
      console.error('检查会话时出错:', error);
      this.isLoggedIn = false;
      this.currentUser = null;
      return {
        success: false,
        isLoggedIn: false,
        user: null,
        error: error.message
      };
    }
  }
  
  /**
   * 用户注册
   * @param {string} email - 邮箱
   * @param {string} password - 密码
   * @returns {Promise<Object>} 注册结果
   */
  async signUp(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      console.log('注册成功:', data);
      return { success: true, data };
    } catch (error) {
      console.error('注册失败:', error);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * 用户登录
   * @param {string} email - 邮箱
   * @param {string} password - 密码
   * @returns {Promise<Object>} 登录结果
   */
  async signIn(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      console.log('登录成功:', data);
      return { success: true, data };
    } catch (error) {
      console.error('登录失败:', error);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * 用户退出
   * @returns {Promise<Object>} 退出结果
   */
  async signOut() {
    try {
      const { error } = await this.supabase.auth.signOut();
      
      if (error) {
        throw new Error(error.message);
      }
      
      console.log('退出成功');
      return { success: true };
    } catch (error) {
      console.error('退出失败:', error);
      return { success: false, error: error.message };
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
      // 显示用户邮箱或ID
      const displayName = authStatus.user.email || authStatus.user.id;
      welcomeText.textContent = `欢迎，${displayName}`;
    } else if (authButtons && userInfo) {
      // 用户未登录，显示登录/注册按钮
      authButtons.style.display = 'block';
      userInfo.style.display = 'none';
    }
    
    // 触发自定义回调函数
    this.emit('uiUpdated', authStatus);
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
   * 清理资源
   */
  destroy() {
    // 取消订阅认证状态变化
    if (this.authStateSubscription && typeof this.authStateSubscription.unsubscribe === 'function') {
      this.authStateSubscription.unsubscribe();
    }
  }
}

// 创建全局单例实例
const supabaseAuth = new SupabaseAuth();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  // 监听状态变化事件，自动更新UI
  supabaseAuth.on('statusChange', (status) => {
    supabaseAuth.updateUI(status);
  });
  
  // 如果有其他模块需要在状态更新时执行操作，可以在这里添加
  // 例如：更新收藏按钮状态、获取用户特定数据等
});

// 导出类和实例
// export { SupabaseAuth, supabaseAuth };
// export default supabaseAuth;