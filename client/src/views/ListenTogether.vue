<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import type { Song } from '@/types'
import { Play, Pause, Heart, SkipBack, SkipForward, List, MessageCircle, ArrowLeft, Send, Clock } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

interface OperitUser {
  id: string
  name: string
  avatar: string
}

interface OperitAI {
  name: string
  avatar: string
}

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()

const audioRef = ref<HTMLAudioElement | null>(null)
const lyricsContainer = ref<HTMLElement | null>(null)
const chatInput = ref('')
const isLiked = ref(false)
const hasNoUrl = ref(false)
const listenTime = ref(0)
let listenTimer: ReturnType<typeof setInterval> | null = null

const userInfo = ref<OperitUser | null>(null)
const aiInfo = ref<OperitAI | null>(null)
const isOperitEnv = ref(false)

const getOperitUserInfo = () => {
  try {
    if (typeof window !== 'undefined' && (window as any).operit) {
      isOperitEnv.value = true
      const operit = (window as any).operit
      if (operit.getUserInfo) {
        userInfo.value = operit.getUserInfo()
      } else {
        userInfo.value = { id: 'user', name: '我', avatar: '' }
      }
      if (operit.getAIInfo) {
        aiInfo.value = operit.getAIInfo()
      } else {
        aiInfo.value = { name: 'AI', avatar: '' }
      }
    }
  } catch (e) {
    console.log('非Operit环境')
    userInfo.value = { id: 'user', name: '我', avatar: '' }
    aiInfo.value = { name: 'AI', avatar: '' }
  }
}

const operitChat = async (message: string, lyric?: string, songName?: string) => {
  try {
    if (typeof window !== 'undefined' && (window as any).operit) {
      const operit = (window as any).operit
      if (operit.chat) {
        const context = `正在听《${songName || '未知歌曲'}》，当前歌词：${lyric || ''}。用户说：${message}`
        return await operit.chat(context)
      }
    }
    return null
  } catch (e) {
    console.error('Operit聊天失败:', e)
    return null
  }
}

const favoritesList = ref<Song[]>([])
const historyList = ref<Song[]>([])

const loadPlaylists = () => {
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
  favoritesList.value = favorites.map((f: Song) => ({
    ...f,
    cover: f.albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${f.albummid}.jpg` : f.cover
  }))
  historyList.value = history.map((h: Song) => ({
    ...h,
    cover: h.albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${h.albummid}.jpg` : h.cover
  }))
}

const formattedListenTime = computed(() => {
  const mins = Math.floor(listenTime.value / 60)
  const secs = listenTime.value % 60
  return `${mins}分${secs}秒`
})

const modeTitle = computed(() => {
  const titles: Record<string, string> = {
    sequence: '顺序播放',
    loop: '循环播放',
    random: '随机播放'
  }
  return titles[playerStore.playMode]
})

const handleModeToggle = () => {
  playerStore.togglePlayMode()
}

const handleNext = async () => {
  await playerStore.nextSong()
  if (playerStore.currentSong?.url) {
    await nextTick()
    setTimeout(() => {
      playerStore.isPlaying = true
      audioRef.value?.play().catch(() => {})
    }, 1200)
  }
}

const handlePrev = async () => {
  await playerStore.prevSong()
  if (playerStore.currentSong?.url) {
    await nextTick()
    setTimeout(() => {
      playerStore.isPlaying = true
      audioRef.value?.play().catch(() => {})
    }, 1200)
  }
}

const isPlaylistOpen = ref(false)

const togglePlayList = () => {
  isPlaylistOpen.value = !isPlaylistOpen.value
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const handlePlay = async () => {
  if (!playerStore.currentSong?.url) {
    ElMessage.warning('无法获取播放链接，请先登录QQ音乐账号')
    return
  }
  if (audioRef.value) {
    if (playerStore.isPlaying) {
      audioRef.value.pause()
      playerStore.togglePlay()
    } else {
      await unlockAudio()
      audioRef.value.play().catch(e => {
        console.error('播放失败:', e)
        if (e?.name === 'NotAllowedError') {
          ElMessage.warning('请先点击页面解锁音频播放')
        } else {
          ElMessage.error('播放失败，请检查网络或登录状态')
        }
      })
      playerStore.togglePlay()
    }
  }
}

const isAudioUnlocked = ref(false)

const unlockAudio = async () => {
  if (isAudioUnlocked.value) return
  try {
    if (audioRef.value) {
      await audioRef.value.play().catch(() => {})
    }
    isAudioUnlocked.value = true
  } catch {
    isAudioUnlocked.value = false
  }
}

let handleFirstInteraction: () => void



const handleTimeUpdate = () => {
  if (audioRef.value) {
    playerStore.updateCurrentTime(audioRef.value.currentTime)
  }
}

const handleLoadedMetadata = () => {
  if (audioRef.value) {
    playerStore.setDuration(audioRef.value.duration)
  }
}

const handleEnded = () => {
  if (playerStore.playMode === 'loop') {
    if (audioRef.value) {
      audioRef.value.currentTime = 0
      audioRef.value.play().catch(() => {})
    }
  } else {
    playerStore.nextSong()
  }
}

const handleAudioPlay = () => {
  playerStore.isPlaying = true
}

const handleAudioPause = () => {
  playerStore.isPlaying = false
}

const handleSeekInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const time = parseFloat(target.value)
  if (audioRef.value) {
    audioRef.value.currentTime = time
    playerStore.updateCurrentTime(time)
  }
}

const scrollToCurrentLyric = () => {
  nextTick(() => {
    if (lyricsContainer.value) {
      const activeLine = lyricsContainer.value.querySelector('.lyric-line.active')
      if (activeLine) {
        activeLine.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  })
}

const handleSendMessage = async () => {
  if (chatInput.value.trim()) {
    const currentLyric = playerStore.lyrics[playerStore.currentLyricIndex]?.text || ''
    playerStore.sendChatMessage(chatInput.value, 'user')
    const userMsg = chatInput.value
    chatInput.value = ''
    
    const response = await operitChat(userMsg, currentLyric, playerStore.currentSong?.songname)
    if (response) {
      playerStore.sendChatMessage(response, 'ai')
    }
  }
}

const toggleLike = () => {
  isLiked.value = !isLiked.value
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  if (isLiked.value && playerStore.currentSong) {
    const exists = favorites.some((f: Song) => f.songmid === playerStore.currentSong!.songmid)
    if (!exists) {
      favorites.push(playerStore.currentSong)
      localStorage.setItem('favorites', JSON.stringify(favorites))
      ElMessage.success('已收藏到我的歌单')
    }
  } else {
    const filtered = favorites.filter((f: Song) => f.songmid !== playerStore.currentSong?.songmid)
    localStorage.setItem('favorites', JSON.stringify(filtered))
    ElMessage.info('已取消收藏')
  }
}

const toggleChatPanel = () => {
  playerStore.toggleChat()
}

watch(() => playerStore.currentLyricIndex, () => {
  scrollToCurrentLyric()
})

watch(() => playerStore.currentSong?.url, async (newUrl, oldUrl) => {
  if (newUrl && newUrl !== oldUrl) {
    await nextTick()
    if (audioRef.value && playerStore.isPlaying) {
      audioRef.value.load()
      audioRef.value.addEventListener('canplaythrough', () => {
        audioRef.value?.play().catch(() => {})
      }, { once: true })
      setTimeout(() => {
        const audio = audioRef.value
        if (audio && audio.readyState >= 4) {
          audio.play().catch(() => {})
        }
      }, 1500)
    }
  }
})

watch(() => playerStore.isChatOpen, (isOpen) => {
  if (isOpen && playerStore.currentSong) {
    setTimeout(async () => {
      await playerStore.triggerAiResponse(playerStore.currentLyric || '')
    }, 500)
  }
})

onMounted(async () => {
  getOperitUserInfo()
  
  const songmid = route.query.songmid as string
  const songname = route.query.songname as string
  const singer = route.query.singer as string
  const cover = route.query.cover as string

  if (songmid) {
    let coverUrl = cover || ''
    if (!coverUrl && route.query.albummid) {
      coverUrl = `https://y.gtimg.cn/music/photo_new/T002R300x300M000${route.query.albummid}.jpg`
    }
    
    const song: Song = {
      songid: songmid,
      songmid,
      songname: songname || '',
      singer: [{ singerid: '', singername: singer || '' }],
      albumid: route.query.albumid as string || '',
      albumname: route.query.albumname as string || '',
      duration: parseInt(route.query.duration as string) || 0,
      albummid: route.query.albummid as string || '',
      cover: coverUrl
    }
    await playerStore.playSong(song)
    
    const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
    const exists = history.some((h: Song) => h.songmid === songmid)
    if (!exists) {
      history.unshift(song)
      if (history.length > 50) {
        history.pop()
      }
      localStorage.setItem('listenHistory', JSON.stringify(history))
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    if (!playerStore.currentSong?.url) {
      hasNoUrl.value = true
    }

    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
    isLiked.value = favorites.some((f: Song) => f.songmid === songmid)
  }

  const savedListenTime = localStorage.getItem('listenTime')
  listenTime.value = savedListenTime ? parseInt(savedListenTime) : 0
  
  listenTimer = setInterval(() => {
    if (playerStore.isPlaying) {
      listenTime.value++
      localStorage.setItem('listenTime', listenTime.value.toString())
    }
  }, 1000)

  handleFirstInteraction = () => {
    unlockAudio()
    document.removeEventListener('click', handleFirstInteraction)
    document.removeEventListener('touchstart', handleFirstInteraction)
    document.removeEventListener('keydown', handleFirstInteraction)
  }

  document.addEventListener('click', handleFirstInteraction)
  document.addEventListener('touchstart', handleFirstInteraction)
  document.addEventListener('keydown', handleFirstInteraction)

  loadPlaylists()
})

onUnmounted(() => {
  if (listenTimer) {
    clearInterval(listenTimer)
  }
  document.removeEventListener('click', handleFirstInteraction)
  document.removeEventListener('touchstart', handleFirstInteraction)
  document.removeEventListener('keydown', handleFirstInteraction)
})
</script>

<template>
  <div class="listen-container">
    <audio
      ref="audioRef"
      :key="playerStore.currentSong?.url || 'no-url'"
      :src="playerStore.currentSong?.url"
      @timeupdate="handleTimeUpdate"
      @loadedmetadata="handleLoadedMetadata"
      @ended="handleEnded"
      @play="handleAudioPlay"
      @pause="handleAudioPause"
      preload="auto"
    />

    <header class="listen-header">
      <button class="back-btn" @click="router.push('/')">
        <ArrowLeft />
      </button>
      <h1>一起听</h1>
      <button class="chat-toggle-btn" @click="toggleChatPanel">
        <MessageCircle />
      </button>
    </header>

    <main class="listen-main">
      <div class="record-section">
        <div class="record-container">
          <div class="record-outer">
            <div class="record-inner" :class="{ spinning: playerStore.isPlaying }">
              <div class="cover-image" :style="playerStore.currentSong?.cover ? { backgroundImage: `url(${playerStore.currentSong.cover})` } : {}">
                <div v-if="!playerStore.currentSong?.cover" class="cover-content">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>



        <div class="listen-duration">
          已经一起听{{ formattedListenTime }}
        </div>

        <div class="avatars-section">
          <div class="avatar-item user-avatar">
            <div class="avatar-circle" :style="{ backgroundImage: userInfo?.avatar ? `url(${userInfo.avatar})` : undefined }">
              <span v-if="!userInfo?.avatar">{{ userInfo?.name || '我' }}</span>
            </div>
            <span class="avatar-name">{{ userInfo?.name || '我' }}</span>
          </div>
          <div class="connection-line">
            <span class="connect-dot"></span>
            <span class="connect-dot"></span>
            <span class="connect-dot"></span>
          </div>
          <div class="avatar-item ai-avatar" @click="toggleChatPanel">
            <div class="avatar-circle" :style="{ backgroundImage: aiInfo?.avatar ? `url(${aiInfo.avatar})` : undefined }">
              <span v-if="!aiInfo?.avatar">{{ aiInfo?.name || 'AI' }}</span>
            </div>
            <span class="avatar-name">{{ aiInfo?.name || 'AI' }}</span>
          </div>
        </div>
      </div>

      <div class="song-info-section">
        <h2 class="song-title">{{ playerStore.currentSong?.songname }}</h2>
        <p class="song-artist">{{ playerStore.currentSong?.singer.map(s => s.singername).join(', ') }}</p>
        
        <div class="tags-row">
          <span class="tag">HQ</span>
          <span class="tag">VIP</span>
          <span class="tag">原声</span>
        </div>
      </div>

      <div class="lyrics-section" ref="lyricsContainer">
        <div v-if="playerStore.lyrics.length === 0" class="no-lyrics">
          <p>暂无歌词</p>
        </div>
        <div v-else class="lyrics-list">
          <div
            v-for="(line, index) in playerStore.lyrics"
            :key="index"
            :class="['lyric-line', { active: index === playerStore.currentLyricIndex, prev: index === playerStore.currentLyricIndex - 1, next: index === playerStore.currentLyricIndex + 1 }]"
          >
            {{ line.text }}
          </div>
        </div>
      </div>

      <div v-if="!playerStore.isChatOpen" class="chat-input-bar">
        <input
          v-model="chatInput"
          type="text"
          placeholder="和Ta聊点什么..."
          @keyup.enter="handleSendMessage"
        />
        <button class="send-btn" @click="handleSendMessage">
          <Send />
        </button>
      </div>

      <div class="player-controls">
        <div class="progress-bar">
          <span class="time">{{ formatTime(playerStore.currentTime) }}</span>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: playerStore.duration > 0 ? `${(playerStore.currentTime / playerStore.duration) * 100}%` : '0%' }"></div>
            <div class="progress-thumb" :style="{ left: playerStore.duration > 0 ? `${(playerStore.currentTime / playerStore.duration) * 100}%` : '0%' }"></div>
            <input 
              type="range" 
              min="0" 
              :max="playerStore.duration || 100" 
              :value="playerStore.currentTime" 
              class="progress-input"
              @input="handleSeekInput"
              :disabled="playerStore.duration <= 0"
            />
          </div>
          <span class="time">{{ playerStore.duration > 0 ? formatTime(playerStore.duration) : '--:--' }}</span>
        </div>

        <div class="control-buttons">
          <button class="control-btn" @click="handleModeToggle" :title="modeTitle">
            <svg v-if="playerStore.playMode === 'sequence'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="11 18 6 12 11 6"/>
              <polyline points="18 18 13 12 18 6"/>
            </svg>
            <svg v-else-if="playerStore.playMode === 'loop'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"/>
              <polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5V19M5 12l7-7 7 7"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
          <button class="control-btn prev-btn" @click="handlePrev">
            <SkipBack />
          </button>
          <button class="play-btn" @click="handlePlay">
            <Pause v-if="playerStore.isPlaying" />
            <Play v-else />
          </button>
          <button class="control-btn next-btn" @click="handleNext">
            <SkipForward />
          </button>
          <button class="control-btn" @click="togglePlayList">
            <List />
          </button>
        </div>
      </div>

      <button class="like-button" @click="toggleLike">
        <Heart :class="{ liked: isLiked }" :fill="isLiked ? '#ff4757' : 'none'" />
      </button>
    </main>

    <div v-if="playerStore.isChatOpen" class="chat-panel">
      <div class="chat-header">
        <div class="chat-avatar">
          <span>AI</span>
        </div>
        <div class="chat-title">
          <h3>AI伴听</h3>
          <p>正在一起听歌</p>
        </div>
        <button class="close-chat" @click="toggleChatPanel">×</button>
      </div>

      <div class="chat-messages">
        <div
          v-for="message in playerStore.chatMessages"
          :key="message.id"
          :class="['chat-message', message.sender]"
        >
          <div class="message-avatar">
            {{ message.sender === 'ai' ? 'AI' : '你' }}
          </div>
          <div class="message-content">
            {{ message.content }}
          </div>
        </div>
      </div>

      <div class="chat-input">
        <input
          v-model="chatInput"
          type="text"
          placeholder="和AI聊天..."
          @keyup.enter="handleSendMessage"
        />
        <button class="send-btn" @click="handleSendMessage">
          <Send />
        </button>
      </div>
    </div>

    <div v-if="isPlaylistOpen" class="playlist-panel">
      <div class="playlist-header">
        <h3>我的歌单</h3>
        <button class="close-playlist" @click="togglePlayList">×</button>
      </div>

      <div class="playlist-content">
        <div class="playlist-column">
          <div class="playlist-column-header">
            <Heart class="column-icon" />
            <span>收藏列表</span>
          </div>
          <div class="playlist-songs">
            <div v-if="favoritesList.length === 0" class="no-songs">
              <p>暂无收藏</p>
            </div>
            <div
              v-for="(song, index) in favoritesList"
              :key="song.songmid"
              :class="['playlist-song', { current: playerStore.currentSong?.songmid === song.songmid }]"
              @click="playerStore.playSong(song, favoritesList, 'favorites')"
            >
              <div class="playlist-song-index">{{ index + 1 }}</div>
              <div class="playlist-song-info">
                <h4>{{ song.songname }}</h4>
                <p>{{ song.singer.map(s => s.singername).join(', ') }}</p>
              </div>
              <div class="playlist-song-duration">{{ formatTime(song.duration) }}</div>
            </div>
          </div>
        </div>

        <div class="playlist-column">
          <div class="playlist-column-header">
            <Clock class="column-icon" />
            <span>历史记录</span>
          </div>
          <div class="playlist-songs">
            <div v-if="historyList.length === 0" class="no-songs">
              <p>暂无记录</p>
            </div>
            <div
              v-for="(song, index) in historyList"
              :key="song.songmid"
              :class="['playlist-song', { current: playerStore.currentSong?.songmid === song.songmid }]"
              @click="playerStore.playSong(song, historyList, 'history')"
            >
              <div class="playlist-song-index">{{ index + 1 }}</div>
              <div class="playlist-song-info">
                <h4>{{ song.songname }}</h4>
                <p>{{ song.singer.map(s => s.singername).join(', ') }}</p>
              </div>
              <div class="playlist-song-duration">{{ formatTime(song.duration) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.listen-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f5f5f5 0%, #e8e8e8 50%, #1a1a2e 100%);
  position: relative;
}

.listen-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
}

.back-btn, .chat-toggle-btn {
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #333;
  transition: all 0.3s;
}

.back-btn:hover, .chat-toggle-btn:hover {
  background: rgba(0, 0, 0, 0.1);
}

.back-btn svg, .chat-toggle-btn svg {
  width: 20px;
  height: 20px;
}

.listen-header h1 {
  color: #333;
  font-size: 18px;
  font-weight: bold;
}

.listen-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  padding-bottom: 120px;
}

.record-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
}

.record-container {
  position: relative;
  margin-bottom: 20px;
}

.record-outer {
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c0c0c0 0%, #a0a0a0 50%, #808080 100%);
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.3),
    inset 0 0 30px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.record-outer::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%);
}

.record-inner {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #1db954, #1ed760);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  position: relative;
}

.record-inner.spinning {
  animation: spin 8s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.cover-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.cover-content {
  color: #fff;
  opacity: 0.8;
}

.cover-content svg {
  width: 60px;
  height: 60px;
}

.record-inner::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #333;
  z-index: 10;
}

.waiting-text {
  color: #666;
  font-size: 14px;
  margin-bottom: 20px;
}

.avatars-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.avatar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.avatar-circle {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
}

.user-avatar .avatar-circle {
  background: linear-gradient(135deg, #1db954, #1ed760);
  box-shadow: 0 4px 12px rgba(29, 185, 84, 0.4);
}

.ai-avatar .avatar-circle {
  background: linear-gradient(135deg, #667eea, #764ba2);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.ai-avatar .avatar-circle:hover {
  transform: scale(1.1);
}

.avatar-name {
  font-size: 12px;
  color: #666;
}

.connection-line {
  display: flex;
  align-items: center;
  gap: 5px;
}

.connect-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1db954;
  animation: pulse 1.5s infinite;
}

.connect-dot:nth-child(2) {
  animation-delay: 0.3s;
}

.connect-dot:nth-child(3) {
  animation-delay: 0.6s;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
}

.listen-duration {
  color: #666;
  font-size: 13px;
  padding: 5px 12px;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 12px;
  white-space: nowrap;
}

.song-info-section {
  text-align: center;
  margin-bottom: 30px;
  width: 100%;
  max-width: 300px;
}

.song-title {
  color: #333;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
}

.song-artist {
  color: #666;
  font-size: 16px;
  margin-bottom: 15px;
}

.tags-row {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.tag {
  padding: 4px 12px;
  background: rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  font-size: 12px;
  color: #666;
}

.lyrics-section {
  width: 100%;
  max-width: 320px;
  height: 150px;
  overflow-y: auto;
  text-align: center;
  position: relative;
}

.lyrics-section::-webkit-scrollbar {
  width: 4px;
}

.lyrics-section::-webkit-scrollbar-track {
  background: transparent;
}

.lyrics-section::-webkit-scrollbar-thumb {
  background: rgba(29, 185, 84, 0.3);
  border-radius: 2px;
}

.lyrics-section::-webkit-scrollbar-thumb:hover {
  background: rgba(29, 185, 84, 0.5);
}

.no-lyrics {
  color: #999;
  padding: 40px;
}

.lyrics-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 0;
}

.lyric-line {
  padding: 8px 16px;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  transition: all 0.3s ease;
  opacity: 0.4;
}

.lyric-line.active {
  color: #1db954;
  font-size: 20px;
  font-weight: bold;
  opacity: 1;
  background: rgba(29, 185, 84, 0.1);
  border-radius: 20px;
}

.lyric-line.prev {
  color: #999;
  font-size: 14px;
  opacity: 0.8;
}

.lyric-line.next {
  color: #999;
  font-size: 14px;
  opacity: 0.8;
}

.chat-input-bar {
  width: 100%;
  max-width: 320px;
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  padding: 12px 15px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.chat-input-bar input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: 14px;
  color: #333;
}

.chat-input-bar input::placeholder {
  color: #999;
}

.chat-input-bar .send-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #1db954;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.chat-input-bar .send-btn:hover {
  background: #1ed760;
}

.chat-input-bar .send-btn svg {
  width: 16px;
  height: 16px;
  color: #fff;
}

.player-controls {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 15px 20px;
  padding-bottom: calc(15px + env(safe-area-inset-bottom));
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}

.time {
  color: #999;
  font-size: 12px;
  width: 45px;
  text-align: center;
}

.progress-track {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
  position: relative;
  cursor: pointer;
  z-index: 1;
  display: flex;
  align-items: center;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1db954, #34d399);
  border-radius: 3px;
  transition: width 0.1s linear;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 14px;
  height: 14px;
  background: #1db954;
  border-radius: 50%;
  box-shadow: 0 2px 6px rgba(29, 185, 84, 0.4);
  transition: left 0.1s linear;
}

.progress-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  top: 0;
  left: 0;
  z-index: 10;
}

.control-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 25px;
}

.control-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #333;
  transition: all 0.3s;
}

.control-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}

.control-btn svg {
  width: 20px;
  height: 20px;
}

.prev-btn svg, .next-btn svg {
  width: 24px;
  height: 24px;
}

.play-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(29, 185, 84, 0.4);
  transition: all 0.3s;
}

.play-btn:hover {
  transform: scale(1.05);
}

.play-btn svg {
  width: 26px;
  height: 26px;
  color: #fff;
}

.like-button {
  position: fixed;
  right: 20px;
  top: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  z-index: 999;
  padding: 15px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 50%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  border: 2px solid transparent;
  transition: all 0.3s;
}

.like-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 30px rgba(255, 71, 87, 0.3);
}

.like-button svg {
  width: 36px;
  height: 36px;
  color: #999;
  transition: all 0.3s;
}

.like-button svg.liked {
  color: #ff4757;
  fill: #ff4757;
}

.like-button span {
  font-size: 12px;
  color: #999;
  display: none;
}

.chat-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(245, 245, 245, 0.98);
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  max-height: 60vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
  box-shadow: 0 -5px 30px rgba(0, 0, 0, 0.1);
  z-index: 101;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  background: #fff;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
}

.chat-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: bold;
}

.chat-title h3 {
  color: #333;
  font-size: 16px;
  margin-bottom: 2px;
}

.chat-title p {
  color: #999;
  font-size: 12px;
}

.close-chat {
  margin-left: auto;
  width: 30px;
  height: 30px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 50%;
  color: #999;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s;
}

.close-chat:hover {
  background: rgba(0, 0, 0, 0.1);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.chat-message {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.chat-message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #fff;
  flex-shrink: 0;
}

.chat-message.ai .message-avatar {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.chat-message.user .message-avatar {
  background: linear-gradient(135deg, #1db954, #1ed760);
}

.message-content {
  max-width: 70%;
  padding: 10px 15px;
  border-radius: 15px;
  font-size: 14px;
  line-height: 1.5;
}

.chat-message.ai .message-content {
  background: rgba(0, 0, 0, 0.05);
  color: #333;
  border-bottom-left-radius: 5px;
}

.chat-message.user .message-content {
  background: linear-gradient(135deg, #1db954, #1ed760);
  color: #fff;
  border-bottom-right-radius: 5px;
}

.chat-input {
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  background: #fff;
}

.chat-input input {
  flex: 1;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 20px;
  padding: 10px 20px;
  color: #333;
  font-size: 14px;
  outline: none;
}

.chat-input input::placeholder {
  color: #999;
}

.chat-input .send-btn {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.chat-input .send-btn svg {
  width: 18px;
  height: 18px;
  color: #fff;
}

.playlist-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(245, 245, 245, 0.98);
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  max-height: 60vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
  box-shadow: 0 -5px 30px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.playlist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  background: #fff;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
}

.playlist-header h3 {
  color: #333;
  font-size: 16px;
  margin: 0;
}

.close-playlist {
  width: 30px;
  height: 30px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 50%;
  color: #999;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s;
}

.close-playlist:hover {
  background: rgba(0, 0, 0, 0.1);
}

.playlist-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.playlist-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(0, 0, 0, 0.05);
}

.playlist-column:last-child {
  border-right: none;
}

.playlist-column-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 15px;
  background: rgba(0, 0, 0, 0.02);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.playlist-column-header .column-icon {
  width: 18px;
  height: 18px;
  color: #ff4757;
}

.playlist-column:last-child .column-icon {
  color: #1db954;
}

.playlist-column-header span {
  color: #333;
  font-size: 14px;
  font-weight: bold;
}

.playlist-songs {
  flex: 1;
  overflow-y: auto;
  padding: 5px;
}

.no-songs {
  text-align: center;
  padding: 30px 10px;
  color: #999;
  font-size: 13px;
}

.playlist-song {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.playlist-song:hover {
  background: rgba(0, 0, 0, 0.03);
}

.playlist-song.current {
  background: rgba(29, 185, 84, 0.1);
}

.playlist-song-index {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.05);
  color: #999;
  font-size: 12px;
  font-weight: bold;
}

.playlist-song.current .playlist-song-index {
  background: #1db954;
  color: #fff;
}

.playlist-song-info {
  flex: 1;
}

.playlist-song-info h4 {
  color: #333;
  font-size: 14px;
  margin: 0 0 3px 0;
}

.playlist-song-info p {
  color: #999;
  font-size: 12px;
  margin: 0;
}

.playlist-song-duration {
  color: #999;
  font-size: 12px;
}

@media (max-width: 480px) {
  .record-outer {
    width: 240px;
    height: 240px;
  }
  
  .record-inner {
    width: 170px;
    height: 170px;
  }
  
  .control-buttons {
    gap: 20px;
  }
}
</style>
