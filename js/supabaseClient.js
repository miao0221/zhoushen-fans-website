import { createClient } from '@supabase/supabase-js'

// 从环境变量获取配置信息，如果没有则使用占位符
const supabaseUrl = process.env.SUPABASE_URL || '你的项目URL'
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '你的anon key'

// 基本的错误处理
if (!supabaseUrl || supabaseUrl === '你的项目URL') {
  console.warn('警告: SUPABASE_URL 未设置或使用默认值')
}

if (!supabaseAnonKey || supabaseAnonKey === '你的anon key') {
  console.warn('警告: SUPABASE_ANON_KEY 未设置或使用默认值')
}

// 创建并导出Supabase客户端实例
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    detectSessionInUrl: true
  }
})