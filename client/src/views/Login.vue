<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { ElMessage } from 'element-plus'
import { Cookie, Copy, Check, Music, ArrowRight, Play, Pause, SkipForward, SkipBack, Disc3 } from 'lucide-vue-next'

const router = useRouter()
const playerStore = usePlayerStore()
const cookie = ref('')
const isLoading = ref(false)
const copied = ref(false)

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const goToListenTogether = () => {
  router.push('/listen-together')
}

const handlePlayToggle = () => {
  playerStore.togglePlay()
}

const handleNext = async () => {
  await playerStore.nextSong()
}

const handlePrev = async () => {
  await playerStore.prevSong()
}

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
  const example = 'uin=123456789; skey=xxx; qqmusic_key=xxx; pskey=xxx; pt2token=xxx; ptcz=xxx'
  navigator.clipboard.writeText(example).then(() => {
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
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
          <p><strong>💡 重要提示：</strong>必须从Network面板复制完整Cookie！因为skey、pskey等关键字段是httpOnly，JavaScript无法读取。</p>
        </div>

        <button class="copy-btn" @click="copyExample">
          <Copy v-if="!copied" />
          <Check v-else />
          <span>{{ copied ? '已复制示例' : '复制示例格式' }}</span>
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

    <div v-if="playerStore.currentSong" class="mini-player-bar">
      <div class="mini-player-info" @click="goToListenTogether">
        <div class="mini-cover" :style="playerStore.currentSong.cover ? { backgroundImage: `url(${playerStore.currentSong.cover})` } : {}">
          <Disc3 v-if="!playerStore.currentSong.cover" class="mini-cover-icon" />
        </div>
        <div class="mini-song-info">
          <h4>{{ playerStore.currentSong.songname }}</h4>
          <p>{{ playerStore.currentSong.singer.map(s => s.singername).join(', ') }}</p>
        </div>
      </div>
      <div class="mini-player-controls">
        <button class="mini-control-btn" @click="handlePrev">
          <SkipBack />
        </button>
        <button class="mini-play-btn" @click="handlePlayToggle">
          <Pause v-if="playerStore.isPlaying" />
          <Play v-else />
        </button>
        <button class="mini-control-btn" @click="handleNext">
          <SkipForward />
        </button>
      </div>
      <div class="mini-progress">
        <span class="mini-time">{{ formatDuration(playerStore.currentTime) }}</span>
        <div class="mini-progress-bar">
          <div class="mini-progress-fill" :style="{ width: playerStore.duration > 0 ? `${(playerStore.currentTime / playerStore.duration) * 100}%` : '0%' }"></div>
        </div>
        <span class="mini-time">{{ playerStore.duration > 0 ? formatDuration(playerStore.duration) : '--:--' }}</span>
      </div>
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

.mini-player-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(20, 20, 30, 0.95);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  z-index: 1000;
}

.mini-player-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  cursor: pointer;
  min-width: 200px;
}

.mini-cover {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-cover-icon {
  width: 20px;
  height: 20px;
  color: #fff;
}

.mini-song-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mini-song-info h4 {
  color: #fff;
  font-size: 14px;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-song-info p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-player-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}

.mini-control-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #fff;
  transition: all 0.3s;
}

.mini-control-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.mini-control-btn svg {
  width: 18px;
  height: 18px;
}

.mini-play-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(29, 185, 84, 0.4);
  transition: all 0.3s;
}

.mini-play-btn:hover {
  transform: scale(1.05);
}

.mini-play-btn svg {
  width: 20px;
  height: 20px;
  color: #fff;
}

.mini-progress {
  flex: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 200px;
}

.mini-time {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  width: 40px;
  text-align: center;
}

.mini-progress-bar {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
}

.mini-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1db954, #34d399);
  border-radius: 2px;
  transition: width 0.1s linear;
}

@media (max-width: 768px) {
  .mini-player-bar {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .mini-progress {
    width: 100%;
    min-width: auto;
    order: 3;
  }
  
  .mini-player-info {
    min-width: auto;
    flex: 1;
  }
  
  .mini-player-controls {
    order: 2;
  }
}
</style>
