<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Cookie, Copy, Check, Music, ArrowRight } from 'lucide-vue-next'

const router = useRouter()
const cookie = ref('')
const isLoading = ref(false)
const copied = ref(false)

const handleLogin = async () => {
  if (!cookie.value.trim()) {
    ElMessage.warning('请输入QQ音乐Cookie')
    return
  }

  isLoading.value = true
  try {
    localStorage.setItem('qqMusicCookie', cookie.value)
    ElMessage.success('登录成功！')
    router.push('/')
  } catch (error) {
    ElMessage.error('网络错误，请稍后重试')
  } finally {
    isLoading.value = false
  }
}

const copyExample = () => {
  const script = `console.log(document.cookie)`
  navigator.clipboard.writeText(script).then(() => {
    copied.value = true
    ElMessage.success('已复制指令，在 y.qq.com 控制台粘贴执行，复制输出的全部内容')
    setTimeout(() => {
      copied.value = false
    }, 3000)
  })
}

const quickStart = () => {
  localStorage.setItem('qqMusicCookie', '')
  ElMessage.info('已进入体验模式，部分歌曲可能无法播放')
  router.push('/')
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo-section">
        <div class="logo-circle">
          <Music />
        </div>
        <h1>QQ音乐一起听</h1>
        <p>与AI一起听歌，感受音乐的魅力</p>
      </div>

      <div class="cookie-guide">
        <div class="guide-icon">
          <Cookie />
        </div>
        <h3>获取QQ音乐Cookie（6步搞定）</h3>
        
        <div class="guide-steps">
          <div class="step">
            <span class="step-number">1</span>
            <span>打开 <a href="https://y.qq.com" target="_blank">QQ音乐网页版</a></span>
          </div>
          
          <div class="step">
            <span class="step-number">2</span>
            <span>登录你的QQ音乐账号（支持绿钻）</span>
          </div>
          
          <div class="step">
            <span class="step-number">3</span>
            <span>按 F12 打开开发者工具，切换到 <strong>Network（网络）</strong> 标签</span>
          </div>
          
          <div class="step">
            <span class="step-number">4</span>
            <span>刷新页面，点击任意一个请求（如 <strong>musicu.fcg</strong>）</span>
          </div>
          
          <div class="step">
            <span class="step-number">5</span>
            <span>在右侧 <strong>Headers（请求头）</strong> 中找到 <strong>Cookie</strong> 字段</span>
          </div>
          
          <div class="step">
            <span class="step-number">6</span>
            <span><strong>右键点击</strong> Cookie字段，选择 <strong>Copy value（复制值）</strong></span>
          </div>
        </div>

        <div class="cookie-tips">
          <p><strong>⚠️ 必须包含 qm_keyst 字段！</strong>这是播放权限的关键。只有3个字段(uin/qqmusic_key/ptcz)会导致所有歌曲403。</p>
          <p><strong>💡 最可靠方法：</strong>从 Network 面板复制完整 Cookie（含 qm_keyst 等所有字段）。</p>
        </div>

        <button class="copy-btn" @click="copyExample">
          <Copy v-if="!copied" />
          <Check v-else />
          <span>{{ copied ? '已复制指令' : '复制控制台Cookie获取指令' }}</span>
        </button>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <div class="input-wrapper">
            <Cookie class="input-icon" />
            <textarea
              v-model="cookie"
              placeholder="粘贴格式：uin=xxx; skey=xxx; qqmusic_key=xxx"
              rows="3"
            />
          </div>
        </div>

        <button type="submit" class="login-btn" :disabled="isLoading">
          <span v-if="isLoading">登录中...</span>
          <span v-else>开始一起听</span>
          <ArrowRight />
        </button>
      </form>

      <button class="quick-start-btn" @click="quickStart">
        <span>跳过登录，直接体验</span>
      </button>

      <p class="tips">
        <span class="tip-icon">*</span>
        Cookie仅用于获取播放链接，不会上传到服务器
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.login-card {
  width: 100%;
  max-width: 480px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-section {
  text-align: center;
  margin-bottom: 30px;
}

.logo-circle {
  width: 90px;
  height: 90px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 10px 40px rgba(29, 185, 84, 0.3);
}

.logo-circle svg {
  width: 45px;
  height: 45px;
  color: #fff;
}

.logo-section h1 {
  color: #fff;
  font-size: 32px;
  margin-bottom: 10px;
  font-weight: bold;
}

.logo-section p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 15px;
}

.cookie-guide {
  background: rgba(29, 185, 84, 0.1);
  border: 1px solid rgba(29, 185, 84, 0.2);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 30px;
}

.guide-icon {
  width: 40px;
  height: 40px;
  background: rgba(29, 185, 84, 0.2);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
}

.guide-icon svg {
  width: 22px;
  height: 22px;
  color: #1db954;
}

.cookie-guide h3 {
  color: #1db954;
  font-size: 16px;
  margin-bottom: 15px;
}

.guide-steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.step-number {
  width: 24px;
  height: 24px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: #fff;
  flex-shrink: 0;
}

.cookie-fields {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  margin-left: 34px;
}

.field {
  padding: 4px 10px;
  background: rgba(29, 185, 84, 0.2);
  border-radius: 4px;
  color: #1db954;
  font-size: 12px;
  font-family: monospace;
}

.tip-text {
  display: block;
  margin-top: 8px;
  margin-left: 34px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.cookie-tips {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 12px;
  margin-top: 15px;
}

.cookie-tips p {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
}

.cookie-guide a {
  color: #1db954;
  text-decoration: none;
}

.cookie-guide a:hover {
  text-decoration: underline;
}

.copy-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(29, 185, 84, 0.2);
  border: 1px solid rgba(29, 185, 84, 0.4);
  border-radius: 10px;
  color: #1db954;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 15px;
}

.copy-btn:hover {
  background: rgba(29, 185, 84, 0.3);
}

.copy-btn svg {
  width: 18px;
  height: 18px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  margin-bottom: 0;
}

.input-wrapper {
  display: flex;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s;
}

.input-wrapper:focus-within {
  border-color: rgba(29, 185, 84, 0.5);
  background: rgba(255, 255, 255, 0.1);
}

.input-icon {
  width: 22px;
  height: 22px;
  color: rgba(255, 255, 255, 0.4);
  margin-right: 12px;
  margin-top: 5px;
  flex-shrink: 0;
}

.input-wrapper textarea {
  flex: 1;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 14px;
  outline: none;
  resize: none;
  font-family: monospace;
  line-height: 1.6;
}

.input-wrapper textarea::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.login-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 17px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 20px rgba(29, 185, 84, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(29, 185, 84, 0.4);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-btn svg {
  width: 18px;
  height: 18px;
}

.quick-start-btn {
  width: 100%;
  padding: 14px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 14px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 15px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 10px;
}

.quick-start-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.8);
}

.tips {
  text-align: center;
  margin-top: 20px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.tip-icon {
  color: #ffc107;
  font-size: 12px;
}
</style>
