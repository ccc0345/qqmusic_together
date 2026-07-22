<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { Play, Pause, SkipForward, SkipBack, Disc3 } from 'lucide-vue-next'

const router = useRouter()
const playerStore = usePlayerStore()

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

const progressPercent = computed(() => {
  return playerStore.duration > 0 ? `${(playerStore.currentTime / playerStore.duration) * 100}%` : '0%'
})
</script>

<template>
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
        <div class="mini-progress-fill" :style="{ width: progressPercent }"></div>
      </div>
      <span class="mini-time">{{ playerStore.duration > 0 ? formatDuration(playerStore.duration) : '--:--' }}</span>
    </div>
  </div>
</template>

<style scoped>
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
