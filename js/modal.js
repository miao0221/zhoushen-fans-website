/**
 * 登录/注册模态框交互功能
 * 实现模态框的显示、隐藏、选项卡切换、登录注册等功能
 */
class AuthModal {
  /**
   * 构造函数
   */
  constructor() {
    // 获取模态框元素
    this.modal = document.getElementById('authModal');
    
    // 获取选项卡元素
    this.loginTab = document.getElementById('loginTab');
    this.registerTab = document.getElementById('registerTab');
    
    // 获取表单元素
    this.loginForm = document.getElementById('loginForm');
    this.registerForm = document.getElementById('registerForm');
    
    // 获取按钮元素
    this.closeButton = document.getElementById('closeModal');
    
    // 初始化事件监听器
    this.initEventListeners();
  }

  /**
   * 初始化事件监听器
   */
  initEventListeners() {
    // 显示模态框的事件（通过导航栏按钮）
    // 使用更可靠的按钮选择方式，避免依赖DOM中的顺序
    const loginButton = document.getElementById('loginBtn') || document.querySelector('.auth-buttons button:nth-child(1)');
    const registerButton = document.getElementById('registerBtn') || document.querySelector('.auth-buttons button:nth-child(2)');
    
    if (loginButton) {
      loginButton.addEventListener('click', () => this.showModal('login'));
    }
    
    if (registerButton) {
      registerButton.addEventListener('click', () => this.showModal('register'));
    }

    // 关闭模态框的事件
    if (this.closeButton) {
      this.closeButton.addEventListener('click', () => this.hideModal());
    }

    // 点击背景遮罩关闭模态框
    if (this.modal) {
      this.modal.addEventListener('click', (event) => {
        if (event.target === this.modal) {
          this.hideModal();
        }
      });
    }

    // ESC键关闭模态框
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.isModalVisible()) {
        this.hideModal();
      }
    });

    // 选项卡切换事件
    if (this.loginTab) {
      this.loginTab.addEventListener('click', () => this.switchTab('login'));
    }
    
    if (this.registerTab) {
      this.registerTab.addEventListener('click', () => this.switchTab('register'));
    }
    
    // 表单提交事件
    if (this.loginForm) {
      this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }
    
    if (this.registerForm) {
      this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    }
    
    // 实时表单验证
    this.initRealTimeValidation();
    
    // 退出按钮事件
    const logoutButton = document.getElementById('logoutBtn');
    if (logoutButton) {
      logoutButton.addEventListener('click', () => this.handleLogout());
    }
  }
  
  /**
   * 初始化实时表单验证
   */
  initRealTimeValidation() {
    // 用户名实时验证
    const usernameInput = document.getElementById('registerUsername');
    if (usernameInput) {
      usernameInput.addEventListener('input', () => {
        this.validateUsername(usernameInput.value);
      });
    }
    
    // 邮箱实时验证
    const emailInput = document.getElementById('registerEmail');
    if (emailInput) {
      emailInput.addEventListener('input', () => {
        this.validateEmail(emailInput.value);
      });
    }
    
    // 密码实时验证
    const passwordInput = document.getElementById('registerPassword');
    if (passwordInput) {
      passwordInput.addEventListener('input', () => {
        this.validatePassword(passwordInput.value);
      });
    }
    
    // 确认密码实时验证
    const confirmPasswordInput = document.getElementById('registerConfirmPassword');
    if (confirmPasswordInput) {
      confirmPasswordInput.addEventListener('input', () => {
        const password = document.getElementById('registerPassword').value;
        this.validateConfirmPassword(password, confirmPasswordInput.value);
      });
    }
    
    // 登录表单实时验证
    const loginIdentifierInput = document.getElementById('loginIdentifier');
    if (loginIdentifierInput) {
      loginIdentifierInput.addEventListener('input', () => {
        this.validateLoginIdentifier(loginIdentifierInput.value);
      });
    }
    
    const loginPasswordInput = document.getElementById('loginPassword');
    if (loginPasswordInput) {
      loginPasswordInput.addEventListener('input', () => {
        this.validateLoginPassword(loginPasswordInput.value);
      });
    }
  }

  /**
   * 显示模态框
   * @param {string} tab - 要激活的选项卡 ('login' 或 'register')
   */
  showModal(tab = 'login') {
    if (this.modal) {
      // 显示模态框
      this.modal.style.display = 'block';
      
      // 切换到指定选项卡
      this.switchTab(tab);
      
      // 防止背景滚动
      document.body.style.overflow = 'hidden';
    }
  }

  /**
   * 隐藏模态框
   */
  hideModal() {
    console.log('调用hideModal方法');
    if (this.modal) {
      console.log('找到模态框元素，准备隐藏');
      // 隐藏模态框
      this.modal.style.display = 'none';
      
      // 恢复背景滚动
      document.body.style.overflow = 'auto';
      console.log('模态框已隐藏');
    } else {
      console.log('未找到模态框元素');
    }
  }

  /**
   * 检查模态框是否可见
   * @returns {boolean} 模态框是否可见
   */
  isModalVisible() {
    return this.modal && this.modal.style.display === 'block';
  }

  /**
   * 切换选项卡
   * @param {string} tab - 要切换到的选项卡 ('login' 或 'register')
   */
  switchTab(tab) {
    if (!this.loginTab || !this.registerTab || !this.loginForm || !this.registerForm) {
      return;
    }

    if (tab === 'login') {
      // 激活登录选项卡
      this.loginTab.classList.add('active');
      this.registerTab.classList.remove('active');
      
      // 显示登录表单
      this.loginForm.style.display = 'block';
      this.registerForm.style.display = 'none';
    } else if (tab === 'register') {
      // 激活注册选项卡
      this.registerTab.classList.add('active');
      this.loginTab.classList.remove('active');
      
      // 显示注册表单
      this.registerForm.style.display = 'block';
      this.loginForm.style.display = 'none';
    }
  }
  
  /**
   * 处理登录表单提交
   * @param {Event} e - 表单提交事件
   */
  async handleLogin(e) {
    e.preventDefault();
    
    // 获取表单数据
    const email = document.getElementById('loginIdentifier').value;
    const password = document.getElementById('loginPassword').value;
    
    // 获取提交按钮
    const submitButton = this.loginForm.querySelector('.submit-btn');
    
    // 验证表单数据
    const isEmailValid = this.validateEmailForLogin(email);
    const isPasswordValid = this.validateLoginPassword(password);
    
    // 如果任何验证失败，不提交表单
    if (!isEmailValid || !isPasswordValid) {
      return;
    }
    
    // 显示加载状态
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = '登录中...';
    submitButton.disabled = true;
    
    try {
      // 使用Supabase Auth进行登录
      console.log('正在使用Supabase Auth登录');
      console.log('请求数据:', { email, password });
      
      const result = await supabaseAuth.signIn(email, password);
      
      if (result.success) {
        // 登录成功
        console.log('登录成功，返回的用户信息:', result.data);
        
        // 显示成功消息
        this.showMessage('login', '登录成功！', 'success');
        
        // 清空表单
        this.clearLoginFormSafely();
        
        // 清除验证错误信息
        this.clearValidationMessages('login');
        
        // 关闭模态框
        console.log('准备关闭模态框');
        setTimeout(() => {
          console.log('执行关闭模态框操作');
          this.hideModal();
        }, 1500); // 延长到1.5秒，让用户看到成功消息
      } else {
        // 登录失败
        console.log('登录失败，错误信息:', result.error);
        this.showMessage('login', result.error, 'error');
      }
    } catch (error) {
      // 网络错误等异常
      console.error('登录请求失败:', error);
      this.showMessage('login', '网络连接失败，请检查网络设置', 'error');
    } finally {
      // 恢复按钮状态
      submitButton.textContent = originalButtonText;
      submitButton.disabled = false;
    }
  }

  /**
   * 安全地清空登录表单
   */
  clearLoginFormSafely() {
    // 手动清空所有输入框的值，避免使用可能出错的reset()方法
    const loginIdentifierInput = document.getElementById('loginIdentifier');
    const loginPasswordInput = document.getElementById('loginPassword');
    
    if (loginIdentifierInput) {
      loginIdentifierInput.value = '';
    }
    
    if (loginPasswordInput) {
      loginPasswordInput.value = '';
    }
  }
  
  /**
   * 处理退出登录
   */
  async handleLogout() {
    try {
      // 使用Supabase Auth退出登录
      await supabaseAuth.signOut();
      
      // 显示退出成功消息
      this.showNotification('退出成功', 'success');
    } catch (error) {
      console.error('退出失败:', error);
      this.showNotification('退出失败: ' + error.message, 'error');
    }
  }
  
  /**
   * 处理注册表单提交
   * @param {Event} e - 表单提交事件
   */
  async handleRegister(e) {
    e.preventDefault();
    
    // 获取表单数据
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // 获取提交按钮
    const submitButton = this.registerForm.querySelector('.submit-btn');
    
    // 验证表单数据
    const isUsernameValid = this.validateUsername(username);
    const isEmailValid = this.validateEmail(email);
    const isPasswordValid = this.validatePassword(password);
    const isConfirmPasswordValid = this.validateConfirmPassword(password, confirmPassword);
    
    // 如果任何验证失败，不提交表单
    if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid) {
      return;
    }
    
    // 显示加载状态
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = '注册中...';
    submitButton.disabled = true;
    
    try {
      // 使用Supabase Auth进行注册
      const result = await supabaseAuth.signUp(email, password);
      
      if (result.success) {
        // 注册成功
        this.showMessage('register', '注册成功！请查看邮箱确认。', 'success');
        
        // 清空表单
        this.clearRegisterForm();
        
        // 清除验证错误信息
        this.clearValidationMessages('register');
        
        // 自动切换到登录选项卡
        setTimeout(() => {
          this.switchTab('login');
          // 自动填充邮箱字段
          document.getElementById('loginIdentifier').value = email;
        }, 1500);
      } else {
        // 注册失败
        this.showMessage('register', result.error, 'error');
      }
    } catch (error) {
      console.error('注册请求失败:', error);
      // 根据错误类型显示不同的消息
      if (error instanceof TypeError) {
        this.showMessage('register', '网络连接失败，请检查网络设置', 'error');
      } else {
        this.showMessage('register', error.message || '网络错误，请检查连接后重试', 'error');
      }
    } finally {
      // 恢复按钮状态
      submitButton.textContent = originalButtonText;
      submitButton.disabled = false;
    }
  }
  
  /**
   * 清空注册表单
   */
  clearRegisterForm() {
    // 手动清空所有输入框的值
    const registerUsernameInput = document.getElementById('registerUsername');
    const registerEmailInput = document.getElementById('registerEmail');
    const registerPasswordInput = document.getElementById('registerPassword');
    const registerConfirmPasswordInput = document.getElementById('registerConfirmPassword');
    
    if (registerUsernameInput) {
      registerUsernameInput.value = '';
    }
    
    if (registerEmailInput) {
      registerEmailInput.value = '';
    }
    
    if (registerPasswordInput) {
      registerPasswordInput.value = '';
    }
    
    if (registerConfirmPasswordInput) {
      registerConfirmPasswordInput.value = '';
    }
  }
  
  /**
   * 验证登录邮箱
   * @param {string} email - 邮箱
   * @returns {boolean} 验证是否通过
   */
  validateEmailForLogin(email) {
    const emailInput = document.getElementById('loginIdentifier');
    const errorMessageElement = this.getErrorMessageElement('loginIdentifier');
    
    // 基本邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
      this.showFieldError(errorMessageElement, '邮箱不能为空');
      this.setFieldInvalid(emailInput);
      return false;
    } else if (!emailRegex.test(email)) {
      this.showFieldError(errorMessageElement, '请输入有效的邮箱地址');
      this.setFieldInvalid(emailInput);
      return false;
    } else {
      this.clearFieldError(errorMessageElement);
      this.setFieldValid(emailInput);
      return true;
    }
  }
  
  /**
   * 验证登录密码
   * @param {string} password - 密码
   * @returns {boolean} 验证是否通过
   */
  validateLoginPassword(password) {
    const passwordInput = document.getElementById('loginPassword');
    const errorMessageElement = this.getErrorMessageElement('loginPassword');
    
    if (!password) {
      this.showFieldError(errorMessageElement, '密码不能为空');
      this.setFieldInvalid(passwordInput);
      return false;
    } else {
      this.clearFieldError(errorMessageElement);
      this.setFieldValid(passwordInput);
      return true;
    }
  }
  
  /**
   * 验证用户名
   * @param {string} username - 用户名
   * @returns {boolean} 验证是否通过
   */
  validateUsername(username) {
    const usernameInput = document.getElementById('registerUsername');
    const errorMessageElement = this.getErrorMessageElement('registerUsername');
    
    // 用户名至少3个字符，只能包含字母、数字、下划线
    const usernameRegex = /^[a-zA-Z0-9_]{3,}$/;
    
    if (!username) {
      this.showFieldError(errorMessageElement, '用户名不能为空');
      this.setFieldInvalid(usernameInput);
      return false;
    } else if (!usernameRegex.test(username)) {
      this.showFieldError(errorMessageElement, '用户名至少3个字符，只能包含字母、数字、下划线');
      this.setFieldInvalid(usernameInput);
      return false;
    } else {
      this.clearFieldError(errorMessageElement);
      this.setFieldValid(usernameInput);
      return true;
    }
  }
  
  /**
   * 验证邮箱
   * @param {string} email - 邮箱
   * @returns {boolean} 验证是否通过
   */
  validateEmail(email) {
    const emailInput = document.getElementById('registerEmail');
    const errorMessageElement = this.getErrorMessageElement('registerEmail');
    
    // 基本邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
      this.showFieldError(errorMessageElement, '邮箱不能为空');
      this.setFieldInvalid(emailInput);
      return false;
    } else if (!emailRegex.test(email)) {
      this.showFieldError(errorMessageElement, '请输入有效的邮箱地址');
      this.setFieldInvalid(emailInput);
      return false;
    } else {
      this.clearFieldError(errorMessageElement);
      this.setFieldValid(emailInput);
      return true;
    }
  }
  
  /**
   * 验证密码
   * @param {string} password - 密码
   * @returns {boolean} 验证是否通过
   */
  validatePassword(password) {
    const passwordInput = document.getElementById('registerPassword');
    const errorMessageElement = this.getErrorMessageElement('registerPassword');
    
    if (!password) {
      this.showFieldError(errorMessageElement, '密码不能为空');
      this.setFieldInvalid(passwordInput);
      return false;
    } else if (password.length < 6) {
      this.showFieldError(errorMessageElement, '密码至少6位字符');
      this.setFieldInvalid(passwordInput);
      return false;
    } else {
      this.clearFieldError(errorMessageElement);
      this.setFieldValid(passwordInput);
      return true;
    }
  }
  
  /**
   * 验证确认密码
   * @param {string} password - 密码
   * @param {string} confirmPassword - 确认密码
   * @returns {boolean} 验证是否通过
   */
  validateConfirmPassword(password, confirmPassword) {
    const confirmPasswordInput = document.getElementById('registerConfirmPassword');
    const errorMessageElement = this.getErrorMessageElement('registerConfirmPassword');
    
    if (!confirmPassword) {
      this.showFieldError(errorMessageElement, '请确认密码');
      this.setFieldInvalid(confirmPasswordInput);
      return false;
    } else if (password !== confirmPassword) {
      this.showFieldError(errorMessageElement, '两次输入的密码不一致');
      this.setFieldInvalid(confirmPasswordInput);
      return false;
    } else {
      this.clearFieldError(errorMessageElement);
      this.setFieldValid(confirmPasswordInput);
      return true;
    }
  }
  
  /**
   * 获取字段错误信息元素
   * @param {string} fieldId - 字段ID
   * @returns {HTMLElement} 错误信息元素
   */
  getErrorMessageElement(fieldId) {
    let errorElement = document.getElementById(`${fieldId}-error`);
    if (!errorElement) {
      const field = document.getElementById(fieldId);
      errorElement = document.createElement('div');
      errorElement.id = `${fieldId}-error`;
      errorElement.className = 'error-message';
      field.parentNode.insertBefore(errorElement, field.nextSibling);
    }
    return errorElement;
  }
  
  /**
   * 显示字段错误信息
   * @param {HTMLElement} errorElement - 错误信息元素
   * @param {string} message - 错误信息
   */
  showFieldError(errorElement, message) {
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.style.display = 'block';
    }
  }
  
  /**
   * 清除字段错误信息
   * @param {HTMLElement} errorElement - 错误信息元素
   */
  clearFieldError(errorElement) {
    if (errorElement) {
      errorElement.style.display = 'none';
    }
  }
  
  /**
   * 设置字段为无效状态
   * @param {HTMLElement} field - 表单字段元素
   */
  setFieldInvalid(field) {
    if (field) {
      field.classList.remove('valid');
      field.classList.add('invalid');
    }
  }
  
  /**
   * 设置字段为有效状态
   * @param {HTMLElement} field - 表单字段元素
   */
  setFieldValid(field) {
    if (field) {
      field.classList.remove('invalid');
      field.classList.add('valid');
    }
  }
  
  /**
   * 清除所有验证错误信息
   * @param {string} formType - 表单类型 ('login' 或 'register')
   */
  clearValidationMessages(formType) {
    let form;
    if (formType === 'login') {
      form = this.loginForm;
    } else if (formType === 'register') {
      form = this.registerForm;
    }
    
    if (form) {
      const errorElements = form.querySelectorAll('.error-message');
      errorElements.forEach(element => {
        element.style.display = 'none';
      });
      
      const inputs = form.querySelectorAll('input');
      inputs.forEach(input => {
        input.classList.remove('valid', 'invalid');
      });
    }
  }
  
  /**
   * 显示消息
   * @param {string} formType - 表单类型 ('login' 或 'register')
   * @param {string} message - 消息内容
   * @param {string} type - 消息类型 ('success' 或 'error')
   */
  showMessage(formType, message, type) {
    let form, messageElement;
    
    if (formType === 'login') {
      form = this.loginForm;
    } else if (formType === 'register') {
      form = this.registerForm;
    }
    
    if (form) {
      // 查找或创建消息显示元素
      messageElement = form.querySelector('.form-message');
      if (!messageElement) {
        messageElement = document.createElement('div');
        messageElement.className = 'form-message';
        // 将消息元素插入到表单的末尾
        form.appendChild(messageElement);
      }
      
      // 设置消息内容和样式
      messageElement.textContent = message;
      messageElement.className = `form-message ${type}`;
      
      // 显示消息
      messageElement.style.display = 'block';
      
      // 3秒后自动隐藏错误消息
      if (type === 'error') {
        setTimeout(() => {
          if (messageElement) {
            messageElement.style.display = 'none';
          }
        }, 3000);
      }
      
      // 对于成功消息，5秒后自动隐藏
      if (type === 'success') {
        setTimeout(() => {
          if (messageElement) {
            messageElement.style.display = 'none';
          }
        }, 5000);
      }
    }
  }
  
  /**
   * 显示通知消息
   * @param {string} message - 消息内容
   * @param {string} type - 消息类型 ('success' 或 'error')
   */
  showNotification(message, type) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 4px;
      color: white;
      font-weight: bold;
      z-index: 1000;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
      ${type === 'success' ? 'background-color: #4CAF50;' : 'background-color: #f44336;'}
    `;
    
    document.body.appendChild(notification);
    
    // 3秒后移除通知
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }
}

// 创建全局实例
const authModal = new AuthModal();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  // 初始化已完成，不需要额外操作
});