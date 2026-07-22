<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { searchSongs, getDailyRecommend } from '@/api'
import type { Song } from '@/types'
import { Search, Music, Disc3, Sparkles, Play, Pause, SkipForward, SkipBack } from 'lucide-vue-next'

const router = useRouter()
const playerStore = usePlayerStore()
const searchKeyword = ref('')
const searchResults = ref<Song[]>([])
const dailyRecommend = ref<Song[]>([])
const isSearching = ref(false)

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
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

const favoritesCount = computed(() => {
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  return favorites.length
})

const historyCount = computed(() => {
  const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
  return history.length
})

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) return
  
  isSearching.value = true
  try {
    const result = await searchSongs(searchKeyword.value, 20)
    const songList = result?.data?.song?.list || []
    searchResults.value = songList.map((item: Record<string, unknown>) => {
      const albummid = String(item.albummid || '')
      return {
        songid: String(item.songid),
        songmid: String(item.songmid),
        songname: String(item.songname),
        singer: (item.singer as Array<Record<string, unknown>>).map(s => ({
          singerid: String(s.id || s.singerid || ''),
          singername: String(s.name || s.singername || '')
        })),
        albumid: String(item.albumid),
        albumname: String(item.albumname),
        albummid,
        duration: Number(item.interval) || 0,
        cover: albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${albummid}.jpg` : ''
      }
    })
  } catch (error) {
    console.error('搜索失败:', error)
  }
  isSearching.value = false
}

const goToListenTogether = (song?: Song) => {
  if (song) {
    router.push({
      name: 'ListenTogether',
      query: {
        songmid: song.songmid,
        songname: song.songname,
        singer: song.singer.map(s => s.singername).join(', '),
        cover: song.cover || '',
        albummid: song.albummid || '',
        albumid: song.albumid || '',
        albumname: song.albumname || '',
        duration: song.duration || 0
      }
    })
  } else {
    router.push('/listen-together')
  }
}

onMounted(async () => {
  try {
    const result = await getDailyRecommend()
    const feed = result?.data?.feed || []
    if (feed.length > 0) {
      const items = feed[0]?.items || []
      dailyRecommend.value = items.map((item: Record<string, unknown>) => {
        const albummid = String(item.albummid || '')
        return {
          songid: String(item.songid),
          songmid: String(item.songmid),
          songname: String(item.songname),
          singer: (item.singer as Array<Record<string, unknown>>).map(s => ({
            singerid: String(s.id || s.singerid || ''),
            singername: String(s.name || s.singername || '')
          })),
          albumid: String(item.albumid),
          albumname: String(item.albumname),
          albummid,
          duration: Number(item.interval) || 0,
          cover: albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${albummid}.jpg` : ''
        }
      })
    }
  } catch (error) {
    console.error('获取每日推荐失败:', error)
  }
})
</script>

<template>
  <div class="home-container">
    <header class="header">
      <div class="logo">
        <Music class="logo-icon" />
        <span>QQ音乐一起听</span>
      </div>
      <button class="login-btn" @click="router.push('/login')">登录</button>
    </header>

    <section class="hero">
      <h1>与AI一起听歌</h1>
      <p>实时歌词互动，智能对话陪伴</p>
      
      <div class="search-box">
        <Search class="search-icon" />
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索歌曲、歌手、歌单..."
          @keyup.enter="handleSearch"
        />
        <button class="search-btn" @click="handleSearch">搜索</button>
      </div>
    </section>

    <section v-if="searchResults.length > 0" class="search-results">
      <h2>搜索结果</h2>
      <div class="song-list">
        <div
          v-for="song in searchResults"
          :key="song.songmid"
          class="song-card"
          @click="goToListenTogether(song)"
        >
          <div class="song-cover" :style="song.cover ? { backgroundImage: `url(${song.cover})` } : {}">
            <Disc3 v-if="!song.cover" class="cover-icon" />
          </div>
          <div class="song-info">
            <h3>{{ song.songname }}</h3>
            <p>{{ song.singer.map(s => s.singername).join(', ') }}</p>
            <p class="album">{{ song.albumname }}</p>
          </div>
          <div class="song-duration">
            {{ formatDuration(song.duration) }}
          </div>
        </div>
      </div>
    </section>

    <section class="playlist-section">
      <h2>我的歌单</h2>
      <div class="playlist-grid">
        <div class="playlist-item" @click="router.push('/playlist?type=favorites')">
          <div class="playlist-icon favorites-icon">
            <Heart />
          </div>
          <div class="playlist-info">
            <h3>收藏歌单</h3>
            <p>{{ favoritesCount }}首歌曲</p>
          </div>
        </div>
        <div class="playlist-item" @click="router.push('/playlist?type=history')">
          <div class="playlist-icon history-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"/>
              <polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
          </div>
          <div class="playlist-info">
            <h3>历史记录</h3>
            <p>{{ historyCount }}首歌曲</p>
          </div>
        </div>
        <div class="playlist-item" @click="router.push('/playlist?type=daily')">
          <div class="playlist-icon daily-icon">
            <Sparkles />
          </div>
          <div class="playlist-info">
            <h3>每日推荐</h3>
            <p>今日精选</p>
          </div>
        </div>
      </div>
    </section>

    <section v-if="dailyRecommend.length > 0" class="daily-recommend">
      <div class="section-header">
        <Sparkles class="section-icon" />
        <h2>每日推荐</h2>
      </div>
      <div class="song-list">
        <div
          v-for="song in dailyRecommend"
          :key="song.songmid"
          class="song-card"
          @click="goToListenTogether(song)"
        >
          <div class="song-cover" :style="song.cover ? { backgroundImage: `url(${song.cover})` } : {}">
            <Disc3 v-if="!song.cover" class="cover-icon" />
          </div>
          <div class="song-info">
            <h3>{{ song.songname }}</h3>
            <p>{{ song.singer.map(s => s.singername).join(', ') }}</p>
            <p class="album">{{ song.albumname }}</p>
          </div>
          <div class="song-duration">
            {{ formatDuration(song.duration) }}
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <p>QQ音乐一起听插件 - 让音乐更有陪伴感</p>
    </footer>

    <div v-if="playerStore.currentSong" class="mini-player-bar">
      <div class="mini-player-info" @click="goToListenTogether()">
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
.home-container {
  min-height: 100vh;
  padding: 0 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  font-size: 24px;
  font-weight: bold;
}

.logo-icon {
  width: 32px;
  height: 32px;
  color: #1db954;
}

.login-btn {
  padding: 8px 20px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border: none;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.hero {
  text-align: center;
  padding: 60px 0;
}

.hero h1 {
  color: #fff;
  font-size: 48px;
  margin-bottom: 20px;
}

.hero p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 18px;
  margin-bottom: 40px;
}

.search-box {
  display: flex;
  align-items: center;
  max-width: 600px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 30px;
  padding: 10px 20px;
}

.search-icon {
  width: 20px;
  height: 20px;
  color: rgba(255, 255, 255, 0.5);
  margin-right: 10px;
}

.search-box input {
  flex: 1;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 16px;
  outline: none;
}

.search-box input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.search-btn {
  padding: 8px 24px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  border: none;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.search-results, .hot-playlists, .featured {
  margin-top: 40px;
}

.search-results h2, .hot-playlists h2, .featured h2 {
  color: #fff;
  font-size: 24px;
  margin-bottom: 20px;
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.song-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.song-card:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(5px);
}

.song-cover {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #1db954, #1ed760);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-icon {
  width: 24px;
  height: 24px;
  color: #fff;
}

.song-info {
  flex: 1;
}

.song-info h3 {
  color: #fff;
  font-size: 16px;
  margin-bottom: 5px;
}

.song-info p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  margin-bottom: 3px;
}

.song-info .album {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.song-duration {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.section-icon {
  width: 24px;
  height: 24px;
  color: #ffd700;
}

.playlist-section {
  margin-top: 30px;
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 15px;
}

.playlist-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.playlist-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.playlist-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.playlist-icon svg {
  width: 24px;
  height: 24px;
  color: #fff;
}

.favorites-icon {
  background: linear-gradient(135deg, #ff4757, #ff6b81);
}

.history-icon {
  background: linear-gradient(135deg, #1db954, #1ed760);
}

.daily-icon {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.playlist-info h3 {
  color: #fff;
  font-size: 16px;
  margin-bottom: 5px;
}

.playlist-info p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
}

.footer {
  text-align: center;
  padding: 40px 0;
  padding-bottom: 120px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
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
