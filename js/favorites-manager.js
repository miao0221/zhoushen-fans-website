/**
 * 收藏功能管理类
 * 使用Supabase数据库存储用户收藏关系
 */

class FavoritesManager {
  /**
   * 构造函数
   */
  constructor() {
    // Supabase客户端实例
    this.supabase = null;
    
    // 当前用户
    this.currentUser = null;
    
    // 用户登录状态
    this.isLoggedIn = false;
    
    // 缓存收藏状态以提高性能
    this.favoriteCache = new Map();
    
    // 初始化
    this.init();
  }
  
  /**
   * 初始化收藏管理器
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
      
      // 检查当前会话
      await this.checkSession();
      
      // 订阅认证状态变化
      this.supabase.auth.onAuthStateChange((event, session) => {
        this.handleAuthStateChange(event, session);
      });
      
      console.log('FavoritesManager初始化完成');
    } catch (error) {
      console.error('初始化FavoritesManager失败:', error);
    }
  }
  
  /**
   * 检查当前会话
   */
  async checkSession() {
    try {
      const { data: { session }, error } = await this.supabase.auth.getSession();
      
      if (error) {
        console.error('检查会话失败:', error);
        return;
      }
      
      if (session) {
        this.isLoggedIn = true;
        this.currentUser = session.user;
        console.log('用户已登录:', this.currentUser);
      } else {
        this.isLoggedIn = false;
        this.currentUser = null;
        console.log('用户未登录');
      }
    } catch (error) {
      console.error('检查会话时出错:', error);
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
        console.log('用户登录:', this.currentUser);
        // 清除缓存，因为用户变了
        this.favoriteCache.clear();
        break;
        
      case 'SIGNED_OUT':
        this.isLoggedIn = false;
        this.currentUser = null;
        console.log('用户退出');
        // 清除缓存
        this.favoriteCache.clear();
        break;
        
      default:
        console.log('其他认证事件:', event);
    }
  }
  
  /**
   * 检查作品是否已被当前用户收藏
   * @param {string} workId - 作品ID
   * @returns {Promise<boolean>} 是否已收藏
   */
  async isFavorited(workId) {
    console.log('检查作品收藏状态，作品ID:', workId);
    
    // 检查用户是否已登录
    if (!this.isLoggedIn) {
      console.log('用户未登录，无法检查收藏状态');
      return false;
    }
    
    // 检查缓存
    if (this.favoriteCache.has(workId)) {
      console.log('从缓存获取收藏状态');
      return this.favoriteCache.get(workId);
    }
    
    try {
      const { data, error } = await this.supabase
        .from('favorites')
        .select('id')
        .eq('user_id', this.currentUser.id)
        .eq('work_id', workId)
        .maybeSingle(); // 使用maybeSingle处理可能不存在的记录
      
      if (error) {
        throw new Error(error.message);
      }
      
      const isFavorited = !!data;
      // 缓存结果
      this.favoriteCache.set(workId, isFavorited);
      console.log('作品收藏状态:', isFavorited);
      
      return isFavorited;
    } catch (error) {
      console.error('检查收藏状态失败:', error);
      return false;
    }
  }
  
  /**
   * 添加收藏
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 操作结果
   */
  async addFavorite(workId) {
    console.log('添加收藏，作品ID:', workId);
    
    // 检查用户是否已登录
    if (!this.isLoggedIn) {
      return { success: false, error: '请先登录后再收藏作品' };
    }
    
    try {
      // 检查是否已经收藏
      const alreadyFavorited = await this.isFavorited(workId);
      if (alreadyFavorited) {
        return { success: true, message: '作品已在收藏中' };
      }
      
      // 插入收藏记录
      const { data, error } = await this.supabase
        .from('favorites')
        .insert({
          user_id: this.currentUser.id,
          work_id: workId
        })
        .select()
        .single();
      
      if (error) {
        throw new Error(error.message);
      }
      
      // 更新缓存
      this.favoriteCache.set(workId, true);
      
      console.log('收藏成功:', data);
      return { success: true, data };
    } catch (error) {
      console.error('添加收藏失败:', error);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * 取消收藏
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 操作结果
   */
  async removeFavorite(workId) {
    console.log('取消收藏，作品ID:', workId);
    
    // 检查用户是否已登录
    if (!this.isLoggedIn) {
      return { success: false, error: '请先登录后再操作' };
    }
    
    try {
      // 删除收藏记录
      const { data, error } = await this.supabase
        .from('favorites')
        .delete()
        .eq('user_id', this.currentUser.id)
        .eq('work_id', workId);
      
      if (error) {
        throw new Error(error.message);
      }
      
      // 更新缓存
      this.favoriteCache.set(workId, false);
      
      console.log('取消收藏成功');
      return { success: true, data };
    } catch (error) {
      console.error('取消收藏失败:', error);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * 获取用户收藏列表
   * @returns {Promise<Object>} 收藏列表
   */
  async getUserFavorites() {
    console.log('获取用户收藏列表');
    
    // 检查用户是否已登录
    if (!this.isLoggedIn) {
      return { success: false, error: '请先登录后再查看收藏' };
    }
    
    try {
      // 联表查询获取收藏的作品详情
      const { data, error } = await this.supabase
        .from('favorites')
        .select(`
          id,
          created_at,
          work_id,
          works (
            id,
            title,
            description,
            type,
            cover_url
          )
        `)
        .eq('user_id', this.currentUser.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        throw new Error(error.message);
      }
      
      // 提取作品信息
      const favorites = data.map(item => ({
        id: item.work_id,
        favorite_id: item.id,
        created_at: item.created_at,
        title: item.works?.title || '未知作品',
        description: item.works?.description || '',
        type: item.works?.type || 'music',
        cover_url: item.works?.cover_url || '/images/placeholder.jpg'
      }));
      
      console.log('获取收藏列表成功，共', favorites.length, '个收藏');
      return { success: true, data: favorites };
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * 初始化作品的收藏状态
   * @param {HTMLElement} button - 收藏按钮元素
   * @param {string} workId - 作品ID
   */
  async initializeFavoriteState(button, workId) {
    console.log('初始化作品收藏状态，作品ID:', workId);
    
    // 检查用户是否已登录
    if (!this.isLoggedIn) {
      // 用户未登录，显示默认状态（空心心）
      const heartIcon = button.querySelector('.heart-icon');
      const favoriteText = button.querySelector('.favorite-text');
      
      if (heartIcon && favoriteText) {
        button.classList.remove('favorited');
        heartIcon.textContent = '♡';
        favoriteText.textContent = '收藏';
      }
      return;
    }
    
    try {
      const isFavorited = await this.isFavorited(workId);
      
      const heartIcon = button.querySelector('.heart-icon');
      const favoriteText = button.querySelector('.favorite-text');
      
      if (isFavorited) {
        button.classList.add('favorited');
        heartIcon.textContent = '❤';
        favoriteText.textContent = '已收藏';
        console.log(`作品 ${workId} 已收藏`);
      } else {
        button.classList.remove('favorited');
        heartIcon.textContent = '♡';
        favoriteText.textContent = '收藏';
        console.log(`作品 ${workId} 未收藏`);
      }
    } catch (error) {
      console.error(`初始化作品 ${workId} 收藏状态时出错:`, error);
    }
  }
  
  /**
   * 切换收藏状态
   * @param {HTMLElement} button - 收藏按钮元素
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 操作结果
   */
  async toggleFavorite(button, workId) {
    console.log('切换收藏状态，作品ID:', workId);
    
    // 检查用户是否已登录
    if (!this.isLoggedIn) {
      return { success: false, error: '请先登录后再收藏作品', action: 'login_required' };
    }
    
    // 获取当前收藏状态
    const isFavorited = button.classList.contains('favorited');
    console.log('当前收藏状态:', isFavorited);
    
    // 显示加载状态
    const heartIcon = button.querySelector('.heart-icon');
    const favoriteText = button.querySelector('.favorite-text');
    const originalText = favoriteText.textContent;
    const originalIcon = heartIcon.textContent;
    
    // 禁用按钮并显示加载状态
    button.disabled = true;
    heartIcon.textContent = '↻';
    favoriteText.textContent = '处理中...';
    console.log('设置按钮为加载状态');
    
    try {
      let result;
      if (isFavorited) {
        // 取消收藏
        console.log('执行取消收藏操作');
        result = await this.removeFavorite(workId);
      } else {
        // 添加收藏
        console.log('执行添加收藏操作');
        result = await this.addFavorite(workId);
      }
      
      if (result.success) {
        // 更新按钮状态
        if (isFavorited) {
          // 更新按钮状态为未收藏
          button.classList.remove('favorited');
          heartIcon.textContent = '♡';
          favoriteText.textContent = '收藏';
          console.log(`作品 ${workId} 已取消收藏`);
        } else {
          // 更新按钮状态为已收藏
          button.classList.add('favorited');
          heartIcon.textContent = '❤';
          favoriteText.textContent = '已收藏';
          console.log(`作品 ${workId} 已收藏`);
        }
        
        return { 
          success: true, 
          action: isFavorited ? 'removed' : 'added',
          message: isFavorited ? '已取消收藏' : '收藏成功'
        };
      } else {
        // 操作失败，恢复原始状态
        heartIcon.textContent = originalIcon;
        favoriteText.textContent = originalText;
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      // 恢复原始状态
      heartIcon.textContent = originalIcon;
      favoriteText.textContent = originalText;
      return { success: false, error: error.message };
    } finally {
      // 恢复按钮状态
      button.disabled = false;
      console.log('恢复按钮状态');
    }
  }
}

// 创建全局单例实例
const favoritesManager = new FavoritesManager();

// 导出类和实例
// export { FavoritesManager, favoritesManager };
// export default favoritesManager;