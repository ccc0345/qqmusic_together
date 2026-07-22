export interface Song {
  songid: string
  songmid: string
  songname: string
  singer: Array<{ singerid: string; singername: string }>
  albumid: string
  albumname: string
  albummid?: string
  strMediaMid?: string
  duration: number
  url?: string
  cover?: string
}

export interface Playlist {
  id: number
  dissname: string
  creator: string
  cover: string
  songCount: number
  listenCount: number
}

export interface LyricLine {
  time: number
  text: string
}

export interface ChatMessage {
  id: string
  content: string
  sender: 'user' | 'ai'
  timestamp: number
}

export interface PlayerState {
  currentSong: Song | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
}
