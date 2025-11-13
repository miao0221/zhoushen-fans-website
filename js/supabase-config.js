// Supabase客户端配置
(function () {
  // Supabase配置信息 - 优先使用环境变量，否则使用默认值
  const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || 'https://hgtcogxsdfhldpvcpabp.supabase.co'
  const supabaseKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhndGNvZ3hzZGZobGRwdmNwYWJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMTY3MjAsImV4cCI6MjA3ODU5MjcyMH0.GCNBOCUDKXRoaPl2gZJveIz9myYOhlC70W6DIf6iRTc'

  // 初始化状态跟踪
  let supabase = null
  let isInitialized = false
  let initPromise = null

  // 创建Supabase客户端实例的安全访问函数
  function getSupabase() {
    if (!isInitialized) {
      throw new Error('Supabase客户端尚未初始化完成')
    }
    return supabase
  }

  // 初始化Supabase客户端
  function initializeSupabase() {
    if (initPromise) {
      return initPromise
    }

    initPromise = new Promise((resolve) => {
      // 等待DOM加载完成
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          performInitialization(resolve)
        })
      } else {
        // DOM已经加载完成
        performInitialization(resolve)
      }
    })

    return initPromise
  }

  // 执行实际的初始化
  function performInitialization(resolve) {
    try {
      // 检查Supabase库是否已加载
      if (!window.supabase) {
        throw new Error('Supabase库未加载，请确保在supabase-config.js之前引入Supabase CDN')
      }

      // 创建Supabase客户端实例
      supabase = window.supabase.createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: true,
          detectSessionInUrl: true
        }
      })

      isInitialized = true
      
      // 将supabase实例添加到全局变量
      window.supabaseClient = supabase
      
      console.log('Supabase客户端已初始化，项目URL:', supabaseUrl)
      
      // 测试连接
      testConnection().then(() => {
        resolve(supabase)
      })
    } catch (error) {
      console.error('Supabase初始化失败:', error)
      resolve(null)
    }
  }

  // 添加连接测试功能
  async function testConnection() {
    if (!isInitialized) return false
    
    try {
      // 测试连接状态
      const { data, error } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .limit(1)

      if (error) {
        console.error('Supabase连接失败:', error)
        return false
      }

      console.log('Supabase连接成功!')
      return true
    } catch (err) {
      console.error('Supabase连接测试异常:', err)
      return false
    }
  }

  // 提供初始化函数供外部使用
  window.initializeSupabase = initializeSupabase
  window.getSupabase = getSupabase

  // 立即开始初始化
  initializeSupabase()
})()