import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Song, ChatMessage, LyricLine } from '@/types'
import { getSongUrl, getLyric, aiChat } from '@/api'

export const usePlayerStore = defineStore('player', () => {
  const currentSong = ref<Song | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(0.7)
  const lyrics = ref<LyricLine[]>([])
  const currentLyricIndex = ref(-1)
  const chatMessages = ref<ChatMessage[]>([])
  const isChatOpen = ref(false)
  const playMode = ref<'sequence' | 'loop' | 'random'>('sequence')
  const playList = ref<Song[]>([])
  const currentIndex = ref(0)
  const currentListType = ref<'favorites' | 'history' | 'default'>('favorites')

  // 非响应式：音频元素引用（跨页面持久存在）
  let audioElement: HTMLAudioElement | null = null

  // AI 主动触发冷却时间（毫秒）
  const AI_TRIGGER_COOLDOWN = 60000
  let lastAiTriggerTime = 0

  const currentLyric = computed(() => {
    if (currentLyricIndex.value >= 0) {
      return lyrics.value[currentLyricIndex.value]?.text || ''
    }
    return ''
  })

  const fetchAudioAsBlob = async (url: string, cookie: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/audio/proxy?url=' + encodeURIComponent(url), {
        headers: {
          'X-QMusic-Cookie': cookie
        }
      })
      if (!response.ok) {
        console.error('获取音频失败:', response.status)
        return null
      }
      const blob = await response.blob()
      if (blob.size === 0) {
        console.error('音频blob为空')
        return null
      }
      const blobUrl = URL.createObjectURL(blob)
      console.log('创建blob URL成功:', blobUrl)
      return blobUrl
    } catch (error) {
      console.error('fetch音频失败:', error)
      return null
    }
  }

  const playSong = async (song: Song, list?: Song[], listType?: 'favorites' | 'history') => {
    if (listType) {
      currentListType.value = listType
    }
    
    if (list) {
      playList.value = list
      currentIndex.value = list.findIndex(s => s.songmid === song.songmid)
      if (currentIndex.value === -1) {
        currentIndex.value = 0
      }
    } else if (playList.value.length === 0 || !playList.value.some(s => s.songmid === song.songmid)) {
      if (currentListType.value === 'favorites') {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
        playList.value = favorites.length > 0 ? favorites : [song]
        currentIndex.value = playList.value.findIndex(s => s.songmid === song.songmid)
        if (currentIndex.value === -1) {
          currentIndex.value = 0
        }
      } else if (currentListType.value === 'history') {
        const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
        playList.value = history.length > 0 ? history : [song]
        currentIndex.value = playList.value.findIndex(s => s.songmid === song.songmid)
        if (currentIndex.value === -1) {
          currentIndex.value = 0
        }
      } else {
        const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
        const combinedList = [song]
        history.forEach((h: Song) => {
          if (h.songmid !== song.songmid && !combinedList.some(s => s.songmid === h.songmid)) {
            combinedList.push(h)
          }
        })
        favorites.forEach((f: Song) => {
          if (f.songmid !== song.songmid && !combinedList.some(s => s.songmid === f.songmid)) {
            combinedList.push(f)
          }
        })
        playList.value = combinedList
        currentIndex.value = 0
      }
    }
    
    lyrics.value = []
    currentLyricIndex.value = -1
    
    currentSong.value = song
    isPlaying.value = true
    currentTime.value = 0
    duration.value = song.duration || 0
    
    const fetchUrlPromise = (async () => {
      try {
        const urlResult = await getSongUrl(song.songmid, song.strMediaMid)
        console.log('播放链接API返回:', urlResult)
        if (urlResult.data?.url && urlResult.data.result === 0 && urlResult.data.url.includes('vkey=') && !urlResult.data.url.includes('vkey=&')) {
          let url = urlResult.data.url
          if (url.startsWith('ws://')) {
            url = url.replace('ws://', 'http://')
          } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'http://' + url
          }
          const cookie = localStorage.getItem('qqMusicCookie') || ''
          const blobUrl = await fetchAudioAsBlob(url, cookie)
          if (blobUrl) {
            song.url = blobUrl
            if (currentSong.value) {
              currentSong.value = { ...currentSong.value, url: song.url }
            }
            console.log('设置播放链接(blob):', song.url)
          } else {
            song.url = '/api/audio/proxy?url=' + encodeURIComponent(url)
            if (currentSong.value) {
              currentSong.value = { ...currentSong.value, url: song.url }
            }
            console.log('设置播放链接(代理):', song.url)
          }
        } else {
          console.log('播放链接获取失败，result:', urlResult.data?.result)
          song.url = ''
          if (currentSong.value) {
            currentSong.value = { ...currentSong.value, url: '' }
          }
        }
      } catch (error) {
        console.error('获取播放链接失败:', error)
        song.url = ''
        if (currentSong.value) {
          currentSong.value = { ...currentSong.value, url: '' }
        }
      }
    })()

    const fetchLyricPromise = (async () => {
      try {
        const lyricResult = await getLyric(song.songmid)
        console.log('歌词API返回:', lyricResult)
        if (lyricResult && lyricResult.lyric) {
          parseLyric(lyricResult.lyric)
          console.log('歌词解析完成，共', lyrics.value.length, '行')
        } else {
          lyrics.value = [{ time: 0, text: '暂无歌词' }]
        }
      } catch (error) {
        console.error('获取歌词失败:', error)
        lyrics.value = [{ time: 0, text: '获取歌词失败' }]
      }
    })()

    await Promise.all([fetchUrlPromise, fetchLyricPromise])

    chatMessages.value = []
    isChatOpen.value = false
    
    return song.url ? Promise.resolve() : Promise.reject(new Error('无播放链接'))
  }

  const togglePlayMode = () => {
    const modes: ('sequence' | 'loop' | 'random')[] = ['sequence', 'loop', 'random']
    const currentIndex = modes.indexOf(playMode.value)
    playMode.value = modes[(currentIndex + 1) % modes.length]
  }

  const nextSong = async () => {
    if (playList.value.length === 0) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
      const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
      
      if (currentListType.value === 'favorites' && favorites.length > 0) {
        playList.value = favorites
      } else if (currentListType.value === 'history' && history.length > 0) {
        playList.value = history
      } else if (favorites.length > 0) {
        playList.value = favorites
      } else if (history.length > 0) {
        playList.value = history
      } else {
        return
      }
      currentIndex.value = 0
    }
    
    let nextIndex: number
    switch (playMode.value) {
      case 'loop':
        nextIndex = currentIndex.value
        break
      case 'random':
        nextIndex = Math.floor(Math.random() * playList.value.length)
        break
      default:
        nextIndex = (currentIndex.value + 1) % playList.value.length
    }
    
    currentIndex.value = nextIndex
    const nextSongItem = playList.value[nextIndex]
    await playSong(nextSongItem)
  }

  const prevSong = async () => {
    if (playList.value.length === 0) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
      const history = JSON.parse(localStorage.getItem('listenHistory') || '[]')
      
      if (currentListType.value === 'favorites' && favorites.length > 0) {
        playList.value = favorites
      } else if (currentListType.value === 'history' && history.length > 0) {
        playList.value = history
      } else if (favorites.length > 0) {
        playList.value = favorites
      } else if (history.length > 0) {
        playList.value = history
      } else {
        return
      }
      currentIndex.value = playList.value.length - 1
    }
    
    let prevIndex: number
    switch (playMode.value) {
      case 'loop':
        prevIndex = currentIndex.value
        break
      case 'random':
        prevIndex = Math.floor(Math.random() * playList.value.length)
        break
      default:
        prevIndex = (currentIndex.value - 1 + playList.value.length) % playList.value.length
    }
    
    currentIndex.value = prevIndex
    const prevSongItem = playList.value[prevIndex]
    await playSong(prevSongItem)
  }

  const base64Decode = (str: string): string => {
    try {
      if (typeof window !== 'undefined' && window.atob) {
        const decoded = window.atob(str)
        const bytes = new Uint8Array(decoded.length)
        for (let i = 0; i < decoded.length; i++) {
          bytes[i] = decoded.charCodeAt(i)
        }
        return new TextDecoder('utf-8').decode(bytes)
      } else {
        return Buffer.from(str, 'base64').toString('utf-8')
      }
    } catch {
      return str
    }
  }

  const parseLyric = (lyricText: string) => {
    try {
      const decoded = base64Decode(lyricText)
      const lines = decoded.split('\n')
      const parsed: LyricLine[] = []
      const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/
      const metadataRegex = /^\[(ti|ar|al|by|offset):/

      lines.forEach((line: string) => {
        if (metadataRegex.test(line)) {
          return
        }
        
        const match = line.match(timeRegex)
        if (match) {
          const minutes = parseInt(match[1])
          const seconds = parseInt(match[2])
          const milliseconds = parseInt(match[3].padEnd(3, '0'))
          const time = minutes * 60 + seconds + milliseconds / 1000
          const text = line.replace(timeRegex, '').trim()
          if (text && !text.includes('词：') && !text.includes('曲：') && !text.includes('编曲：') && !text.includes('制作人：') && !text.includes('合声：') && !text.includes('吉他：') && !text.includes('贝斯：') && !text.includes('鼓：') && !text.includes('录音') && !text.includes('混音') && !text.includes('工程：')) {
            parsed.push({ time, text })
          }
        }
      })

      parsed.sort((a, b) => a.time - b.time)
      lyrics.value = parsed
    } catch (e) {
      console.error('歌词解析失败:', e)
      lyrics.value = []
    }
  }

  const updateCurrentTime = (time: number) => {
    currentTime.value = time
    
    for (let i = lyrics.value.length - 1; i >= 0; i--) {
      if (time >= lyrics.value[i].time) {
        currentLyricIndex.value = i
        break
      }
    }
    
    checkLyricTrigger()
  }

  const checkLyricTrigger = () => {
    if (!currentSong.value || !isPlaying.value) return

    const now = Date.now()
    if (now - lastAiTriggerTime < AI_TRIGGER_COOLDOWN) return

    const line = lyrics.value[currentLyricIndex.value]
    if (line) {
      lastAiTriggerTime = now
      setTimeout(async () => {
        await triggerAiResponse(line.text)
      }, 1000)
    }
  }

  const triggerAiResponse = async (lyric: string) => {
    if (!currentSong.value) return
    
    try {
      const response = await aiChat('听歌中', lyric, currentSong.value.songname)
      if (response.code === 200) {
        chatMessages.value.push({
          id: Date.now().toString(),
          content: response.data.response,
          sender: 'ai',
          timestamp: Date.now()
        })
      }
    } catch (error) {
      console.error('AI回应失败:', error)
    }
  }

  const sendChatMessage = async (message: string, sender: 'user' | 'ai' = 'user') => {
    if (!message.trim()) return

    chatMessages.value.push({
      id: Date.now().toString(),
      content: message,
      sender,
      timestamp: Date.now()
    })

    if (sender === 'user') {
      try {
        console.log('发送AI消息:', message, '歌词:', currentLyric.value, '歌曲:', currentSong.value?.songname)
        const response = await aiChat(message, currentLyric.value, currentSong.value?.songname)
        console.log('AI返回:', response)
        if (response.code === 200) {
          chatMessages.value.push({
            id: Date.now().toString(),
            content: response.data.response,
            sender: 'ai',
            timestamp: Date.now()
          })
        } else {
          console.error('AI返回错误:', response)
        }
      } catch (error) {
        console.error('AI对话失败:', error)
      }
    }
  }

  const toggleChat = () => {
    isChatOpen.value = !isChatOpen.value
  }

  // 设置音频元素（由 App.vue 在挂载时调用）
  const setAudioElement = (el: HTMLAudioElement | null) => {
    audioElement = el
  }

  // 播放中标志（防止重复调用 play() 导致 AbortError）
  let isPlayRequestPending = false

  // 播放音频
  const play = async () => {
    if (!audioElement) return
    // 仅用请求锁防抖，不依赖 isPlaying（因为 playSong 会提前设 isPlaying=true）
    if (isPlayRequestPending) return
    isPlayRequestPending = true
    try {
      // 如果已经在播放，无需重复调用
      if (!audioElement.paused) {
        isPlaying.value = true
        return
      }
      await audioElement.play()
      isPlaying.value = true
    } catch (e: any) {
      // AbortError 是 play() 被 pause() 打断，属于正常竞态，忽略即可
      if (e?.name === 'AbortError') {
        console.log('播放请求被打断（正常现象）')
      } else {
        console.error('播放失败:', e)
      }
    } finally {
      isPlayRequestPending = false
    }
  }

  // 暂停音频
  const pause = () => {
    if (!audioElement) return
    isPlayRequestPending = false
    audioElement.pause()
    isPlaying.value = false
  }

  // 跳转到指定时间
  const seek = (time: number) => {
    if (audioElement) {
      audioElement.currentTime = time
      currentTime.value = time
    }
  }

  const togglePlay = () => {
    if (isPlaying.value) {
      pause()
    } else {
      play()
    }
  }

  const setDuration = (time: number) => {
    duration.value = time
  }

  const setVolume = (vol: number) => {
    volume.value = vol
  }

  const clearPlayer = () => {
    currentSong.value = null
    isPlaying.value = false
    currentTime.value = 0
    duration.value = 0
    lyrics.value = []
    currentLyricIndex.value = -1
    chatMessages.value = []
    isChatOpen.value = false
  }

  const setCurrentListType = (type: 'favorites' | 'history' | 'default') => {
    currentListType.value = type
  }

  return {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    lyrics,
    currentLyricIndex,
    currentLyric,
    chatMessages,
    isChatOpen,
    playMode,
    playList,
    currentIndex,
    currentListType,
    playSong,
    togglePlay,
    play,
    pause,
    seek,
    setAudioElement,
    setDuration,
    updateCurrentTime,
    setVolume,
    sendChatMessage,
    toggleChat,
    triggerAiResponse,
    togglePlayMode,
    nextSong,
    prevSong,
    clearPlayer,
    setCurrentListType
  }
})
