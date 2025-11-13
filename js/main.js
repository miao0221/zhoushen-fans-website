// ======================
// API通信模块
// ======================

/**
 * API通信类
 * 负责与后端服务器进行通信
 */
class ApiManager {
  constructor() {
    this.baseURL = 'http://localhost:3000';
    this.isConnected = false;
    this.init();
  }

  /**
   * 初始化API管理器
   */
  async init() {
    // 页面加载时自动检查后端连接状态
    await this.checkBackendStatus();
  }

  /**
   * 检查后端服务状态
   * @returns {Promise<Object>} 健康检查结果
   */
  async checkBackendStatus() {
    try {
      // 显示加载状态
      this.showLoadingStatus('正在检查后端服务连接...');

      // 调用后端健康检查接口
      const response = await fetch(`${this.baseURL}/health`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.status === 'ok') {
        this.isConnected = true;
        this.showConnectionStatus('后端服务正常', 'success');
        console.log('后端服务连接成功:', data.message);
      } else {
        this.isConnected = false;
        this.showConnectionStatus('后端服务异常', 'error');
        console.warn('后端服务返回异常状态:', data);
      }
      
      return data;
    } catch (error) {
      this.isConnected = false;
      this.showConnectionStatus('后端服务连接失败', 'error');
      console.error('检查后端服务状态时出错:', error);
      // 降级使用本地数据
      return { status: 'error', message: '无法连接到后端服务' };
    } finally {
      // 隐藏加载状态
      this.hideLoadingStatus();
    }
  }

  /**
   * 显示连接状态信息
   * @param {string} message - 状态消息
   * @param {string} type - 状态类型 ('success' 或 'error')
   */
  showConnectionStatus(message, type) {
    // 查找或创建状态显示元素
    let statusElement = document.getElementById('backend-status');
    if (!statusElement) {
      statusElement = document.createElement('div');
      statusElement.id = 'backend-status';
      statusElement.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        padding: 10px 15px;
        border-radius: 5px;
        font-weight: bold;
        z-index: 1000;
        transition: opacity 0.3s;
      `;
      document.body.appendChild(statusElement);
    }

    // 根据状态类型设置样式
    if (type === 'success') {
      statusElement.style.backgroundColor = '#4CAF50';
      statusElement.style.color = 'white';
    } else {
      statusElement.style.backgroundColor = '#f44336';
      statusElement.style.color = 'white';
    }

    statusElement.textContent = message;
    
    // 3秒后淡出
    setTimeout(() => {
      statusElement.style.opacity = '0';
      setTimeout(() => {
        if (statusElement.parentNode) {
          statusElement.parentNode.removeChild(statusElement);
        }
      }, 300);
    }, 3000);
  }

  /**
   * 显示加载状态
   * @param {string} message - 加载消息
   */
  showLoadingStatus(message) {
    // 查找或创建加载状态元素
    let loadingElement = document.getElementById('api-loading');
    if (!loadingElement) {
      loadingElement = document.createElement('div');
      loadingElement.id = 'api-loading';
      loadingElement.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        padding: 20px;
        background-color: rgba(0, 0, 0, 0.8);
        color: white;
        border-radius: 5px;
        z-index: 1001;
      `;
      document.body.appendChild(loadingElement);
    }
    
    loadingElement.textContent = message;
  }

  /**
   * 隐藏加载状态
   */
  hideLoadingStatus() {
    const loadingElement = document.getElementById('api-loading');
    if (loadingElement && loadingElement.parentNode) {
      loadingElement.parentNode.removeChild(loadingElement);
    }
  }

  /**
   * 获取所有作品数据
   * @returns {Promise<Array>} 作品数据数组
   */
  async fetchAllWorks() {
    try {
      // 显示加载状态
      this.showLoadingStatus('正在加载作品数据...');

      // 调用后端获取所有作品接口
      const response = await fetch(`${this.baseURL}/api/works`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取所有作品数据时出错:', error);
      throw error;
    } finally {
      // 隐藏加载状态
      this.hideLoadingStatus();
    }
  }

  /**
   * 获取音乐作品数据
   * @returns {Promise<Array>} 音乐作品数据数组
   */
  async fetchMusicWorks() {
    try {
      // 显示加载状态
      this.showLoadingStatus('正在加载音乐作品数据...');

      // 调用后端获取音乐作品接口
      const response = await fetch(`${this.baseURL}/api/works/music`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取音乐作品数据时出错:', error);
      throw error;
    } finally {
      // 隐藏加载状态
      this.hideLoadingStatus();
    }
  }

  /**
   * 获取视频作品数据
   * @returns {Promise<Array>} 视频作品数据数组
   */
  async fetchVideoWorks() {
    try {
      // 显示加载状态
      this.showLoadingStatus('正在加载视频作品数据...');

      // 调用后端获取视频作品接口
      const response = await fetch(`${this.baseURL}/api/works/video`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取视频作品数据时出错:', error);
      throw error;
    } finally {
      // 隐藏加载状态
      this.hideLoadingStatus();
    }
  }

  /**
   * 根据ID获取单个作品详情
   * @param {string} id - 作品ID
   * @returns {Promise<Object>} 作品详情对象
   */
  async fetchWorkById(id) {
    try {
      // 显示加载状态
      this.showLoadingStatus('正在加载作品详情...');

      // 调用后端获取单个作品详情接口
      const response = await fetch(`${this.baseURL}/api/works/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('作品不存在');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('获取作品详情时出错:', error);
      throw error;
    } finally {
      // 隐藏加载状态
      this.hideLoadingStatus();
    }
  }
}

// ======================
// 作品展示模块
// ======================

/**
 * 作品展示类
 * 负责从后端获取作品数据并渲染到页面
 */
class WorksDisplay {
  constructor(apiManager) {
    this.apiManager = apiManager;
    this.musicContainer = document.querySelector('.music-grid');
    this.videoContainer = document.querySelector('.video-grid');
    this.init();
  }

  /**
   * 初始化作品展示模块
   */
  async init() {
    // 页面加载时自动获取并展示所有作品
    await this.loadAndDisplayWorks();
  }

  /**
   * 加载并展示所有作品
   */
  async loadAndDisplayWorks() {
    try {
      // 获取音乐作品并展示
      await this.loadAndDisplayMusicWorks();
      
      // 获取视频作品并展示
      await this.loadAndDisplayVideoWorks();
    } catch (error) {
      console.error('加载作品数据失败:', error);
      this.showError('加载作品数据失败，请检查网络连接或稍后重试');
    }
  }

  /**
   * 加载并展示音乐作品
   */
  async loadAndDisplayMusicWorks() {
    try {
      // 从后端获取音乐作品数据
      const musicWorks = await this.apiManager.fetchMusicWorks();
      
      // 渲染音乐作品到页面
      this.renderMusicWorks(musicWorks);
    } catch (error) {
      console.error('加载音乐作品失败:', error);
      this.showError('加载音乐作品失败');
    }
  }

  /**
   * 加载并展示视频作品
   */
  async loadAndDisplayVideoWorks() {
    try {
      // 从后端获取视频作品数据
      const videoWorks = await this.apiManager.fetchVideoWorks();
      
      // 渲染视频作品到页面
      this.renderVideoWorks(videoWorks);
    } catch (error) {
      console.error('加载视频作品失败:', error);
      this.showError('加载视频作品失败');
    }
  }

  /**
   * 渲染音乐作品到页面
   * @param {Array} musicWorks - 音乐作品数组
   */
  renderMusicWorks(musicWorks) {
    if (!this.musicContainer) {
      console.error('未找到音乐作品容器');
      return;
    }

    // 清空现有内容
    this.musicContainer.innerHTML = '';

    // 如果没有音乐作品，显示提示信息
    if (!musicWorks || musicWorks.length === 0) {
      this.musicContainer.innerHTML = '<p>暂无音乐作品</p>';
      return;
    }

    // 为每个音乐作品创建HTML元素
    musicWorks.forEach(work => {
      const musicCard = this.createMusicCard(work);
      this.musicContainer.appendChild(musicCard);
    });
  }

  /**
   * 渲染视频作品到页面
   * @param {Array} videoWorks - 视频作品数组
   */
  renderVideoWorks(videoWorks) {
    if (!this.videoContainer) {
      console.error('未找到视频作品容器');
      return;
    }

    // 清空现有内容
    this.videoContainer.innerHTML = '';

    // 如果没有视频作品，显示提示信息
    if (!videoWorks || videoWorks.length === 0) {
      this.videoContainer.innerHTML = '<p>暂无视频作品</p>';
      return;
    }

    // 为每个视频作品创建HTML元素
    videoWorks.forEach(work => {
      const videoCard = this.createVideoCard(work);
      this.videoContainer.appendChild(videoCard);
    });
  }

  /**
   * 创建音乐作品卡片元素
   * @param {Object} work - 音乐作品对象
   * @returns {HTMLElement} 音乐卡片元素
   */
  createMusicCard(work) {
    const card = document.createElement('div');
    card.className = 'music-card';
    
    // 使用作品数据填充卡片内容
    card.innerHTML = `
      <div class="music-cover glass-reflection">
        <img src="${work.coverUrl || '/images/placeholder.jpg'}" alt="${work.title}" onerror="this.src='/images/placeholder.jpg'">
      </div>
      <div class="music-info">
        <h3>${work.title}</h3>
        <p>${work.description}</p>
        <p>发行日期: ${work.releaseDate || '未知'}</p>
        <p>时长: ${work.duration || '未知'}</p>
        <button class="play-btn" data-id="${work.id}">▶</button>
        <button class="favorite-btn" data-work-id="${work.id}">
          <span class="heart-icon">♡</span>
          <span class="favorite-text">收藏</span>
        </button>
      </div>
    `;
    
    // 为播放按钮添加事件监听器
    const playBtn = card.querySelector('.play-btn');
    playBtn.addEventListener('click', () => {
      console.log(`播放音乐作品: ${work.title}`);
      // 这里可以集成实际的播放逻辑
      alert(`即将播放: ${work.title}`);
    });
    
    // 为收藏按钮添加事件监听器
    const favoriteBtn = card.querySelector('.favorite-btn');
    favoriteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleFavoriteToggle(favoriteBtn, work.id);
    });
    
    // 初始化收藏状态
    this.initializeFavoriteState(favoriteBtn, work.id);
    
    return card;
  }

  /**
   * 创建视频作品卡片元素
   * @param {Object} work - 视频作品对象
   * @returns {HTMLElement} 视频卡片元素
   */
  createVideoCard(work) {
    const card = document.createElement('div');
    card.className = 'video-card';
    
    // 使用作品数据填充卡片内容
    card.innerHTML = `
      <div class="video-thumbnail">
        <img src="${work.coverUrl || '/images/placeholder.jpg'}" alt="${work.title}" onerror="this.src='/images/placeholder.jpg'">
        <div class="video-play-icon">▶</div>
      </div>
      <div class="video-info">
        <h3>${work.title}</h3>
        <p>${work.description}</p>
        <p>发行日期: ${work.releaseDate || '未知'}</p>
        <p>时长: ${work.duration || '未知'}</p>
        <button class="favorite-btn" data-work-id="${work.id}">
          <span class="heart-icon">♡</span>
          <span class="favorite-text">收藏</span>
        </button>
      </div>
    `;
    
    // 为视频卡片添加点击事件监听器
    card.addEventListener('click', () => {
      console.log(`播放视频作品: ${work.title}`);
      // 这里可以集成实际的播放逻辑
      alert(`即将播放: ${work.title}`);
    });
    
    // 为收藏按钮添加事件监听器
    const favoriteBtn = card.querySelector('.favorite-btn');
    favoriteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleFavoriteToggle(favoriteBtn, work.id);
    });
    
    // 初始化收藏状态
    this.initializeFavoriteState(favoriteBtn, work.id);
    
    return card;
  }

  /**
   * 初始化收藏状态
   * @param {HTMLElement} button - 收藏按钮元素
   * @param {string} workId - 作品ID
   */
  async initializeFavoriteState(button, workId) {
    console.log('初始化收藏状态，作品ID:', workId);
    
    // 使用FavoritesManager初始化收藏状态
    if (typeof favoritesManager !== 'undefined') {
      await favoritesManager.initializeFavoriteState(button, workId);
    } else {
      // 回退到旧的实现方式
      // 使用SupabaseAuth检查用户是否已登录
      let isLoggedIn = false;
      if (typeof supabaseAuth !== 'undefined') {
        isLoggedIn = supabaseAuth.isLoggedIn;
        console.log('使用SupabaseAuth检查登录状态:', isLoggedIn);
      } else if (typeof authStatus !== 'undefined') {
        // 回退到旧的AuthStatus检查方法
        isLoggedIn = authStatus.isLoggedIn;
        console.log('使用AuthStatus检查登录状态:', isLoggedIn);
      } else {
        // 回退到旧的检查方法
        const token = this.getAuthToken();
        isLoggedIn = !!token;
        console.log('使用旧方法检查登录状态:', isLoggedIn);
      }
      
      if (!isLoggedIn) {
        console.log('用户未登录，不检查收藏状态');
        return;
      }

      try {
        // 使用正确的认证方式获取收藏状态
        let headers = {};
        if (typeof supabaseAuth !== 'undefined' && supabaseAuth.currentUser) {
          // 使用Supabase Auth获取用户session并构造Authorization头部
          const { data: { session } } = await supabaseAuth.supabase.auth.getSession();
          if (session) {
            headers['Authorization'] = `Bearer ${session.access_token}`;
          }
        } else if (typeof authStatus !== 'undefined') {
          // 使用旧的AuthStatus获取认证头部信息
          headers = authStatus.getAuthHeaders();
        } else {
          // 回退到旧的认证方式
          const token = this.getAuthToken();
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }
        }

        if (!headers['Authorization']) {
          throw new Error('未找到认证信息');
        }

        const response = await fetch(`http://localhost:3000/api/favorites/check/${workId}`, {
          headers: headers
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('解析响应JSON时出错:', parseError);
          throw new Error(`服务器响应格式错误: ${text}`);
        }
        
        if (data.status === 'success') {
          const isFavorited = data.data.is_favorited;
          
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
        } else {
          throw new Error(data.message || '检查收藏状态失败');
        }
      } catch (error) {
        console.error(`检查作品 ${workId} 收藏状态时出错:`, error);
        // 出错时保持默认状态（未收藏）
      }
    }
  }

  /**
   * 处理收藏状态切换
   * @param {HTMLElement} button - 收藏按钮元素
   * @param {string} workId - 作品ID
   */
  async handleFavoriteToggle(button, workId) {
    console.log('处理收藏状态切换，作品ID:', workId);
    
    // 使用FavoritesManager处理收藏切换
    if (typeof favoritesManager !== 'undefined') {
      const result = await favoritesManager.toggleFavorite(button, workId);
      
      if (!result.success) {
        if (result.action === 'login_required') {
          // 显示登录提示并打开登录模态框
          alert('请先登录后再收藏作品');
          
          // 显示登录模态框
          const modal = document.getElementById('authModal');
          if (modal) {
            modal.style.display = 'block';
            console.log('已显示登录模态框');
          } else {
            console.error('未找到登录模态框元素');
          }
        } else {
          alert(`操作失败: ${result.error}`);
        }
      } else {
        // 操作成功，显示提示
        alert(result.message);
      }
    } else {
      // 回退到旧的实现方式
      // 使用SupabaseAuth检查用户是否已登录
      let isLoggedIn = false;
      let currentUser = null;
      if (typeof supabaseAuth !== 'undefined') {
        isLoggedIn = supabaseAuth.isLoggedIn;
        currentUser = supabaseAuth.currentUser;
        console.log('使用SupabaseAuth检查登录状态:', { isLoggedIn, currentUser });
      } else if (typeof authStatus !== 'undefined') {
        // 回退到旧的AuthStatus检查方法
        isLoggedIn = authStatus.isLoggedIn;
        currentUser = authStatus.currentUser;
        console.log('使用AuthStatus检查登录状态:', { isLoggedIn, currentUser });
      } else {
        // 回退到旧的检查方法
        const token = this.getAuthToken();
        isLoggedIn = !!token;
        console.log('使用旧方法检查登录状态:', isLoggedIn);
      }
      
      // 如果未登录，显示登录提示并打开登录模态框
      if (!isLoggedIn) {
        console.log('用户未登录，显示登录提示');
        alert('请先登录后再收藏作品');
        
        // 显示登录模态框
        const modal = document.getElementById('authModal');
        if (modal) {
          modal.style.display = 'block';
          console.log('已显示登录模态框');
        } else {
          console.error('未找到登录模态框元素');
        }
        return;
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
        // 使用正确的认证方式获取认证头部信息
        let headers = {};
        if (typeof supabaseAuth !== 'undefined' && supabaseAuth.currentUser) {
          // 使用Supabase Auth获取用户session并构造Authorization头部
          const { data: { session } } = await supabaseAuth.supabase.auth.getSession();
          if (session) {
            headers['Authorization'] = `Bearer ${session.access_token}`;
            headers['Content-Type'] = 'application/json';
          }
        } else if (typeof authStatus !== 'undefined') {
          // 使用旧的AuthStatus获取认证头部信息
          headers = authStatus.getAuthHeaders();
          headers['Content-Type'] = 'application/json';
        } else {
          // 回退到旧的认证方式
          const token = this.getAuthToken();
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
            headers['Content-Type'] = 'application/json';
          }
        }

        if (!headers['Authorization']) {
          throw new Error('未找到认证信息');
        }
        
        let response;
        if (isFavorited) {
          // 取消收藏
          console.log('执行取消收藏操作');
          response = await fetch(`http://localhost:3000/api/favorites/${workId}`, {
            method: 'DELETE',
            headers: headers
          });
        } else {
          // 添加收藏
          console.log('执行添加收藏操作');
          response = await fetch('http://localhost:3000/api/favorites', {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({ work_id: workId })
          });
        }
        
        if (!response.ok) {
          // 特别处理认证失败的情况
          if (response.status === 401) {
            console.warn('认证失败，token可能已过期');
            // 清除本地认证状态
            if (typeof supabaseAuth !== 'undefined') {
              await supabaseAuth.signOut();
            } else if (typeof authStatus !== 'undefined') {
              authStatus.logout();
            } else {
              localStorage.removeItem('auth');
            }
            // 显示登录提示
            alert('登录已过期，请重新登录');
            // 显示登录模态框
            const modal = document.getElementById('authModal');
            if (modal) {
              modal.style.display = 'block';
            }
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('解析响应JSON时出错:', parseError);
          throw new Error(`服务器响应格式错误: ${text}`);
        }
        
        if (data.status === 'success') {
          if (isFavorited) {
            // 更新按钮状态为未收藏
            button.classList.remove('favorited');
            heartIcon.textContent = '♡';
            favoriteText.textContent = '收藏';
            console.log(`作品 ${workId} 已取消收藏`);
            alert('已取消收藏');
          } else {
            // 更新按钮状态为已收藏
            button.classList.add('favorited');
            heartIcon.textContent = '❤';
            favoriteText.textContent = '已收藏';
            console.log(`作品 ${workId} 已收藏`);
            alert('收藏成功');
          }
        } else {
          throw new Error(data.message || (isFavorited ? '取消收藏失败' : '收藏失败'));
        }
      } catch (error) {
        console.error('收藏操作失败:', error);
        alert(`操作失败: ${error.message}`);
        // 恢复原始状态
        heartIcon.textContent = originalIcon;
        favoriteText.textContent = originalText;
      } finally {
        // 恢复按钮状态
        button.disabled = false;
        console.log('恢复按钮状态');
      }
    }
  }

  /**
   * 获取认证token
   * @returns {string|null} token或null
   */
  getAuthToken() {
    try {
      const authData = JSON.parse(localStorage.getItem('auth'));
      return authData ? authData.token : null;
    } catch (e) {
      console.error('解析token时出错:', e);
      return null;
    }
  }

  /**
   * 带认证的fetch请求
   * @param {string} url - 请求URL
   * @param {Object} options - fetch选项
   * @returns {Promise<Object>} 响应数据
   */
  async fetchWithAuth(url, options = {}) {
    const token = this.getAuthToken();
    if (!token) {
      throw new Error('未找到认证信息');
    }

    const baseURL = 'http://localhost:3000';
    const fullURL = baseURL + url;
    
    const fetchOptions = {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    };

    const response = await fetch(fullURL, fetchOptions);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  }

  /**
   * 显示错误信息
   * @param {string} message - 错误消息
   */
  showError(message) {
    // 创建错误提示元素
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      padding: 20px;
      background-color: #f44336;
      color: white;
      border-radius: 5px;
      z-index: 1001;
      text-align: center;
    `;
    errorElement.textContent = message;
    
    // 添加到页面
    document.body.appendChild(errorElement);
    
    // 3秒后自动移除
    setTimeout(() => {
      if (errorElement.parentNode) {
        errorElement.parentNode.removeChild(errorElement);
      }
    }, 3000);
  }
}

// ======================
// 导航功能模块
// ======================

/**
 * 导航栏交互功能
 * 包括滚动时导航栏背景颜色变化、当前页面菜单项高亮显示等
 */
class Navigation {
  constructor() {
    this.nav = document.querySelector('nav');
    this.navLinks = document.querySelectorAll('.nav-links a');
    this.init();
  }

  init() {
    // 滚动时导航栏背景颜色变化
    window.addEventListener('scroll', () => this.handleScroll());

    // 当前页面菜单项高亮显示
    this.highlightCurrentPage();

    // 移动端汉堡菜单功能将在后续实现
    this.setupMobileMenu();
    
    // 监听AuthStatus事件以更新用户界面
    if (typeof authStatus !== 'undefined') {
      // 监听登录事件
      authStatus.on('login', (data) => {
        console.log('用户已登录:', data);
        this.updateUserInterface(true, data.user);
      });
      
      // 监听退出事件
      authStatus.on('logout', () => {
        console.log('用户已退出');
        this.updateUserInterface(false, null);
      });
    }
  }

  /**
   * 滚动时改变导航栏背景颜色
   */
  handleScroll() {
    if (window.scrollY > 50) {
      this.nav.style.backgroundColor = 'rgba(74, 144, 226, 0.95)';
      this.nav.style.boxShadow = '0 2px 15px rgba(0, 0, 0, 0.2)';
    } else {
      this.nav.style.backgroundColor = 'rgba(74, 144, 226, 0.85)';
      this.nav.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
  }

  /**
   * 高亮显示当前页面菜单项
   */
  highlightCurrentPage() {
    const currentPage = location.pathname.split('/').pop() || 'index.html';
    this.navLinks.forEach(link => {
      if (link.getAttribute('href') === currentPage) {
        link.classList.add('active');
      }
    });
  }

  /**
   * 设置移动端菜单功能
   */
  setupMobileMenu() {
    // 移动端汉堡菜单功能将在后续实现
    console.log('移动端菜单功能待实现');
  }
  
  /**
   * 更新用户界面状态
   * @param {boolean} isLoggedIn - 用户是否已登录
   * @param {Object|null} user - 用户信息
   */
  updateUserInterface(isLoggedIn, user) {
    const authButtons = document.querySelector('.auth-buttons');
    const userInfo = document.querySelector('.user-info');
    const welcomeText = document.getElementById('welcomeText');
    
    if (isLoggedIn && user && authButtons && userInfo && welcomeText) {
      // 用户已登录，显示用户信息
      authButtons.style.display = 'none';
      userInfo.style.display = 'flex';
      welcomeText.textContent = `欢迎，${user.username}`;
    } else if (authButtons && userInfo) {
      // 用户未登录，显示登录/注册按钮
      authButtons.style.display = 'flex';
      userInfo.style.display = 'none';
    }
  }
}

// ======================
// 音乐播放功能模块
// ======================

/**
 * 音乐播放器类
 * 实现播放/暂停按钮状态切换、模拟播放进度条等功能
 */
class MusicPlayer {
  constructor() {
    this.players = [];
    this.currentlyPlaying = null;
    this.init();
  }

  init() {
    // 获取所有播放按钮
    const playButtons = document.querySelectorAll('.play-btn');
    playButtons.forEach((button, index) => {
      const player = new SinglePlayer(button, index);
      this.players.push(player);
    });

    console.log(`初始化了 ${this.players.length} 个播放器实例`);
  }

  /**
   * 停止当前播放的音乐
   */
  stopCurrent() {
    if (this.currentlyPlaying) {
      this.currentlyPlaying.stop();
      this.currentlyPlaying = null;
    }
  }

  /**
   * 播放指定音乐
   * @param {SinglePlayer} player - 要播放的音乐播放器实例
   */
  play(player) {
    this.stopCurrent();
    this.currentlyPlaying = player;
    player.play();
  }
}

/**
 * 单个音乐播放器类
 */
class SinglePlayer {
  constructor(button, index) {
    this.button = button;
    this.index = index;
    this.isPlaying = false;
    this.init();
  }

  init() {
    this.button.addEventListener('click', () => this.togglePlay());
  }

  /**
   * 切换播放/暂停状态
   */
  togglePlay() {
    if (this.isPlaying) {
      this.stop();
    } else {
      // 通知音乐播放器停止当前播放的音乐
      window.musicPlayer.play(this);
    }
  }

  /**
   * 播放音乐
   */
  play() {
    this.isPlaying = true;
    this.button.textContent = '❚❚'; // 显示暂停图标
    console.log(`开始播放音乐 ${this.index + 1}`);
  }

  /**
   * 停止播放
   */
  stop() {
    this.isPlaying = false;
    this.button.textContent = '▶'; // 显示播放图标
    console.log(`停止播放音乐 ${this.index + 1}`);
  }
}

// ======================
// 收藏管理模块
// ======================

/**
 * 收藏管理类
 * 负责处理作品收藏相关的功能
 */
class FavoriteManager {
  constructor(apiManager) {
    this.apiManager = apiManager;
    this.init();
  }

  /**
   * 初始化收藏管理器
   */
  init() {
    // 可以在这里添加初始化逻辑
    console.log('收藏管理器初始化完成');
  }

  /**
   * 切换作品收藏状态
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 操作结果
   */
  async toggleFavorite(workId) {
    try {
      // 先检查当前收藏状态
      const statusResponse = await this.checkFavoriteStatus(workId);
      
      if (statusResponse.status === 'success') {
        if (statusResponse.data.is_favorited) {
          // 已收藏，执行取消收藏
          return await this.unfavoriteWork(workId);
        } else {
          // 未收藏，执行收藏
          return await this.favoriteWork(workId);
        }
      } else {
        throw new Error(statusResponse.message || '检查收藏状态失败');
      }
    } catch (error) {
      console.error('切换收藏状态时出错:', error);
      throw error;
    }
  }

  /**
   * 收藏作品
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 收藏结果
   */
  async favoriteWork(workId) {
    try {
      const response = await this.apiManager.fetchWithAuth('/api/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ work_id: workId })
      });

      return response;
    } catch (error) {
      console.error('收藏作品时出错:', error);
      throw error;
    }
  }

  /**
   * 取消收藏作品
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 取消收藏结果
   */
  async unfavoriteWork(workId) {
    try {
      const response = await this.apiManager.fetchWithAuth(`/api/favorites/${workId}`, {
        method: 'DELETE'
      });

      return response;
    } catch (error) {
      console.error('取消收藏作品时出错:', error);
      throw error;
    }
  }

  /**
   * 检查作品收藏状态
   * @param {string} workId - 作品ID
   * @returns {Promise<Object>} 收藏状态
   */
  async checkFavoriteStatus(workId) {
    try {
      const response = await this.apiManager.fetchWithAuth(`/api/favorites/check/${workId}`);
      return response;
    } catch (error) {
      console.error('检查收藏状态时出错:', error);
      throw error;
    }
  }

  /**
   * 获取用户收藏列表
   * @returns {Promise<Object>} 收藏列表
   */
  async getFavorites() {
    try {
      const response = await this.apiManager.fetchWithAuth('/api/favorites');
      return response;
    } catch (error) {
      console.error('获取收藏列表时出错:', error);
      throw error;
    }
  }
}

// ======================
// 图片和内容动画模块
// ======================

/**
 * 动画管理类
 * 实现图片懒加载、滚动动画等功能
 */
class AnimationManager {
  constructor() {
    this.init();
  }

  init() {
    // 页面加载时的加载动画
    this.handlePageLoad();

    // 滚动时的淡入/上浮动画
    this.handleScrollAnimations();

    console.log('动画管理器初始化完成');
  }

  /**
   * 页面加载动画
   */
  handlePageLoad() {
    document.body.style.opacity = '1';
    console.log('页面加载动画完成');
  }

  /**
   * 滚动动画处理
   */
  handleScrollAnimations() {
    window.addEventListener('scroll', () => {
      // 这里可以添加滚动时的动画逻辑
      console.log('滚动事件触发');
    });
  }

  /**
   * 图片懒加载功能
   */
  lazyLoadImages() {
    // 图片懒加载逻辑
    console.log('图片懒加载功能待实现');
  }
}

// ======================
// 表单处理模块
// ======================

/**
 * 表单处理类
 * 实现登录/注册表单验证等功能
 */
class FormHandler {
  constructor(apiManager, worksDisplay) {
    this.apiManager = apiManager;
    this.worksDisplay = worksDisplay;
    this.init();
  }

  init() {
    // 获取登录/注册按钮
    const loginButton = document.querySelector('.auth-buttons button:nth-child(1)');
    const registerButton = document.querySelector('.auth-buttons button:nth-child(2)');

    if (loginButton) {
      loginButton.addEventListener('click', () => this.handleLogin());
    }

    if (registerButton) {
      registerButton.addEventListener('click', () => this.handleRegister());
    }

    // 监听AuthStatus事件
    if (typeof authStatus !== 'undefined') {
      // 登录成功时更新界面
      authStatus.on('login', () => {
        this.updateAuthState();
      });

      // 退出登录时更新界面
      authStatus.on('logout', () => {
        this.updateAuthState();
      });

      // 状态变化时更新界面
      authStatus.on('statusChange', () => {
        this.updateAuthState();
      });
    }

    // 页面加载时检查登录状态
    this.updateAuthState();

    console.log('表单处理器初始化完成');
  }

  /**
   * 更新认证状态
   */
  updateAuthState() {
    // 使用AuthStatus获取当前状态
    let isLoggedIn = false;
    let currentUser = null;
    
    if (typeof authStatus !== 'undefined') {
      isLoggedIn = authStatus.isLoggedIn;
      currentUser = authStatus.currentUser;
    } else {
      // 回退到旧的检查方法
      const token = this.getAuthToken();
      isLoggedIn = !!token;
    }

    const authButtons = document.querySelector('.auth-buttons');
    const userInfo = document.querySelector('.user-info');
    const welcomeText = document.getElementById('welcomeText');
    const logoutBtn = document.getElementById('logoutBtn');

    if (isLoggedIn && authButtons && userInfo && welcomeText && logoutBtn) {
      // 用户已登录
      authButtons.style.display = 'none';
      userInfo.style.display = 'flex';

      // 显示用户信息
      if (currentUser) {
        welcomeText.textContent = `欢迎，${currentUser.username}`;
      } else {
        // 如果AuthStatus中没有用户信息，尝试获取
        this.fetchUserInfo()
          .then(userInfoData => {
            welcomeText.textContent = `欢迎，${userInfoData.username}`;
          })
          .catch(error => {
            console.error('获取用户信息失败:', error);
            welcomeText.textContent = '欢迎，用户';
          });
      }

      // 为退出按钮添加事件监听器
      logoutBtn.addEventListener('click', () => this.handleLogout());

      // 更新所有作品卡片的收藏状态
      if (this.worksDisplay) {
        this.refreshAllFavoriteStates();
      }
    } else if (authButtons && userInfo) {
      // 用户未登录
      authButtons.style.display = 'flex';
      userInfo.style.display = 'none';

      // 更新所有作品卡片的收藏状态
      if (this.worksDisplay) {
        this.refreshAllFavoriteStates();
      }
    }
  }

  /**
   * 刷新所有作品卡片的收藏状态
   */
  async refreshAllFavoriteStates() {
    // 延迟一小段时间确保DOM更新完成
    await new Promise(resolve => setTimeout(resolve, 100));

    // 获取所有收藏按钮
    const favoriteButtons = document.querySelectorAll('.favorite-btn');
    
    // 重新初始化每个按钮的收藏状态
    favoriteButtons.forEach(button => {
      const workId = button.getAttribute('data-work-id');
      if (workId) {
        // 重置为默认状态
        button.classList.remove('favorited');
        const heartIcon = button.querySelector('.heart-icon');
        const favoriteText = button.querySelector('.favorite-text');
        if (heartIcon) heartIcon.textContent = '♡';
        if (favoriteText) favoriteText.textContent = '收藏';
        
        // 重新检查状态
        if (this.worksDisplay) {
          this.worksDisplay.initializeFavoriteState(button, workId);
        }
      }
    });
  }

  /**
   * 获取用户信息
   * @returns {Promise<Object>} 用户信息
   */
  async fetchUserInfo() {
    // 如果AuthStatus可用且有用户信息，直接返回
    if (typeof authStatus !== 'undefined' && authStatus.currentUser) {
      return Promise.resolve(authStatus.currentUser);
    }

    // 否则使用旧的方法获取用户信息
    const token = this.getAuthToken();
    if (!token) {
      throw new Error('未找到认证信息');
    }

    const response = await fetch('http://localhost:3000/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.status === 'success') {
      return data.user;
    } else {
      throw new Error(data.message || '获取用户信息失败');
    }
  }

  /**
   * 处理登录操作
   */
  handleLogin() {
    console.log('登录按钮被点击');
    // 显示登录模态框
    const modal = document.getElementById('authModal');
    if (modal) {
      modal.style.display = 'block';
    }
  }

  /**
   * 处理注册操作
   */
  handleRegister() {
    console.log('注册按钮被点击');
    // 显示注册模态框
    const modal = document.getElementById('authModal');
    const registerTab = document.getElementById('registerTab');
    const loginTab = document.getElementById('loginTab');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    
    if (modal && registerTab && loginTab && registerForm && loginForm) {
      modal.style.display = 'block';
      registerTab.click(); // 切换到注册标签
    }
  }

  /**
   * 处理退出操作
   */
  handleLogout() {
    // 使用AuthStatus处理退出登录
    if (typeof authStatus !== 'undefined') {
      authStatus.logout();
    } else {
      // 回退到旧的方法
      localStorage.removeItem('auth');
      this.updateAuthState();
    }
    
    console.log('用户已退出');
  }

  /**
   * 获取认证token
   * @returns {string|null} token或null
   */
  getAuthToken() {
    try {
      const authData = JSON.parse(localStorage.getItem('auth'));
      return authData ? authData.token : null;
    } catch (e) {
      console.error('解析token时出错:', e);
      return null;
    }
  }

  /**
   * 验证邮箱格式
   * @param {string} email - 邮箱地址
   * @returns {boolean} 是否为有效邮箱格式
   */
  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  /**
   * 检查密码强度
   * @param {string} password - 密码
   * @returns {number} 密码强度等级 (0-3)
   */
  checkPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    return strength;
  }
}

// ======================
// 主应用类
// ======================

/**
 * 主应用类
 * 整合所有功能模块
 */
class ZhouShenWebsite {
  constructor() {
    this.navigation = null;
    this.musicPlayer = null;
    this.favoriteManager = null;
    this.animationManager = null;
    this.formHandler = null;
    this.apiManager = null;
    this.worksDisplay = null;
    this.init();
  }

  /**
   * 初始化应用
   */
  async init() {
    try {
      console.log('正在初始化周深粉丝网站...');
      
      // 初始化API管理器
      this.apiManager = new ApiManager();
      
      // 初始化作品展示模块
      this.worksDisplay = new WorksDisplay(this.apiManager);
      
      // 初始化导航栏功能
      this.navigation = new Navigation();
      
      // 初始化动画管理器
      this.animationManager = new AnimationManager();
      
      // 初始化表单处理器，传入 apiManager 和 worksDisplay 实例
      this.formHandler = new FormHandler(this.apiManager, this.worksDisplay);
      
      // 初始化收藏管理器
      this.favoriteManager = new FavoriteManager(this.apiManager);

      // 初始化音乐播放器
      this.musicPlayer = new MusicPlayer();

      // 将音乐播放器实例添加到全局对象，供其他组件使用
      window.musicPlayer = this.musicPlayer;

      console.log('周深粉丝网站初始化完成！');
    } catch (error) {
      console.error('应用初始化失败:', error);
    }
  }
}

// ======================
// 应用启动
// ======================

// 当DOM加载完成后启动应用
document.addEventListener('DOMContentLoaded', () => {
  window.zhouShenApp = new ZhouShenWebsite();
});

// 添加错误处理
window.addEventListener('error', (event) => {
  console.error('发生错误:', event.error);
});