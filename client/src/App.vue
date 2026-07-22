<script setup lang="ts">
import { ref, onMounted, watch, nextTick, computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import MiniPlayer from '@/components/MiniPlayer.vue'

const playerStore = usePlayerStore()
const route = useRoute()
const audioRef = ref<HTMLAudioElement | null>(null)

// 一起听页面有自己的播放控制，不显示全局迷你播放栏
const showMiniPlayer = computed(() => {
  return route.name !== 'ListenTogether' && playerStore.currentSong
})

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

// 监听歌曲 URL 变化，自动加载并播放
watch(() => playerStore.currentSong?.url, async (newUrl, oldUrl) => {
  if (newUrl && newUrl !== oldUrl) {
    await nextTick()
    if (audioRef.value) {
      // 重新绑定 audio 元素到 store（防止引用丢失）
      playerStore.setAudioElement(audioRef.value)
      if (playerStore.isPlaying) {
        audioRef.value.load()
        // canplaythrough 触发时播放
        audioRef.value.addEventListener('canplaythrough', () => {
          playerStore.play()
        }, { once: true })
        // 兜底：如果 canplaythrough 没触发，1.5秒后尝试播放
        setTimeout(() => {
          if (audioRef.value && audioRef.value.readyState >= 3) {
            playerStore.play()
          }
        }, 1500)
      }
    }
  }
})

onMounted(() => {
  playerStore.setAudioElement(audioRef.value)
})
</script>

<template>
  <RouterView />
  <audio
    ref="audioRef"
    :src="playerStore.currentSong?.url"
    @timeupdate="handleTimeUpdate"
    @loadedmetadata="handleLoadedMetadata"
    @ended="handleEnded"
    @play="handleAudioPlay"
    @pause="handleAudioPause"
    preload="auto"
  />
  <MiniPlayer v-if="showMiniPlayer" />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}
</style>
