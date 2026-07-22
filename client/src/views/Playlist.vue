<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { getDailyRecommend } from '@/api'
import type { Song } from '@/types'
import { ArrowLeft, Heart, Clock, Sparkles, Disc3, Play, Pause, SkipForward, SkipBack } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()

const playlistType = computed(() => route.query.type as string || 'favorites')
const songs = ref<Song[]>([])
const isLikedMap = ref<Record<string, boolean>>({})

const playlistTitle = computed(() => {
  const titles: Record<string, string> = {
    favorites: '收藏歌单',
    history: '历史记录',
    daily: '每日推荐'
  }
  return titles[playlistType.value] || '歌单'
})

const playlistIcon = computed(() => {
  const icons: Record<string, string> = {
    favorites: 'heart',
    history: 'clock',
    daily: 'sparkles'
  }
  return icons[playlistType.value] || 'heart'
})

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const loadSongs = async () => {
  if (playlistType.value === 'favorites') {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
    songs.value = favorites.map((f: Song) => ({
      ...f,
      cover: f.albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${f.albummid}.jpg` : f.cover
    }))
  } else if (playlistType.value === 'history') {
    const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
    songs.value = history.map((h: Song) => ({
      ...h,
      cover: h.albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${h.albummid}.jpg` : h.cover
    }))
  } else if (playlistType.value === 'daily') {
    try {
      const result = await getDailyRecommend()
      const feed = result?.data?.feed || []
      if (feed.length > 0) {
        const items = feed[0]?.items || []
        songs.value = items.map((item: Record<string, unknown>) => {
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
  }
  
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  songs.value.forEach(song => {
    isLikedMap.value[song.songmid] = favorites.some((f: Song) => f.songmid === song.songmid)
  })
}

const toggleLike = (song: Song) => {
  isLikedMap.value[song.songmid] = !isLikedMap.value[song.songmid]
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  if (isLikedMap.value[song.songmid]) {
    const exists = favorites.some((f: Song) => f.songmid === song.songmid)
    if (!exists) {
      favorites.push(song)
      localStorage.setItem('favorites', JSON.stringify(favorites))
    }
  } else {
    const filtered = favorites.filter((f: Song) => f.songmid !== song.songmid)
    localStorage.setItem('favorites', JSON.stringify(filtered))
  }
}

const goToListenTogether = (song: Song) => {
  router.push({
    name: 'ListenTogether',
    query: {
      songmid: song.songmid,
      songname: song.songname,
      singer: song.singer.map(s => s.singername).join(', '),
      cover: song.cover || ''
    }
  })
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

onMounted(() => {
  loadSongs()
})
</script>

<template>
  <div class="playlist-container">
    <header class="playlist-header">
      <button class="back-btn" @click="router.push('/')">
        <ArrowLeft />
      </button>
      <h1>{{ playlistTitle }}</h1>
      <div class="header-icon">
        <Heart v-if="playlistIcon === 'heart'" />
        <Clock v-else-if="playlistIcon === 'clock'" />
        <Sparkles v-else />
      </div>
    </header>

    <main class="playlist-main">
      <div v-if="songs.length === 0" class="empty-state">
        <div class="empty-icon">
          <Disc3 />
        </div>
        <p>暂无歌曲</p>
      </div>

      <div v-else class="song-list">
        <div
          v-for="song in songs"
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
          <div class="song-actions">
            <button class="like-btn" @click.stop="toggleLike(song)">
              <Heart :class="{ liked: isLikedMap[song.songmid] }" :fill="isLikedMap[song.songmid] ? '#ff4757' : 'none'" />
            </button>
            <span class="song-duration">
              {{ formatDuration(song.duration) }}
            </span>
          </div>
        </div>
      </div>
    </main>

    <div v-if="playerStore.currentSong" class="mini-player-bar">
      <div class="mini-player-info" @click="goToListenTogether(playerStore.currentSong)">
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
.playlist-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.playlist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.05);
}

.back-btn {
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.1);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #fff;
  transition: all 0.3s;
}

.back-btn:hover {
  background: rgba(0, 0, 0, 0.2);
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.playlist-header h1 {
  color: #fff;
  font-size: 18px;
  font-weight: bold;
}

.header-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-icon svg {
  width: 24px;
  height: 24px;
  color: #fff;
}

.playlist-main {
  padding: 20px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
}

.empty-icon {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.empty-icon svg {
  width: 40px;
  height: 40px;
  color: rgba(255, 255, 255, 0.5);
}

.empty-state p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 16px;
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

.song-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.like-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
}

.like-btn svg {
  width: 24px;
  height: 24px;
  color: #999;
  transition: all 0.3s;
}

.like-btn svg.liked {
  color: #ff4757;
  fill: #ff4757;
}

.song-duration {
  color: rgba(255, 255, 255, 0.5);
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

.playlist-main {
  padding-bottom: 100px;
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