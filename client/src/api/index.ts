import axios from 'axios'

const getCookie = () => {
  return localStorage.getItem('qqMusicCookie') || ''
}

const instance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'X-QMusic-Cookie': getCookie()
  }
})

instance.interceptors.request.use(config => {
  config.headers['X-QMusic-Cookie'] = getCookie()
  return config
})

export const searchSongs = async (keyword: string, limit = 10, page = 1) => {
  const response = await instance.get('/search', {
    params: { key: keyword, limit, page }
  })
  return response.data
}

export const getSongUrl = async (songmid: string, mediaMid?: string) => {
  const params: Record<string, string> = { id: songmid }
  if (mediaMid) {
    params.mediaMid = mediaMid
  }
  const response = await instance.get('/song/url', { params })
  return response.data
}

export const getLyric = async (songmid: string) => {
  const response = await instance.get('/lyric', {
    params: { id: songmid }
  })
  return response.data
}

export const getPlaylist = async (id: number) => {
  const response = await instance.get('/playlist', {
    params: { id }
  })
  return response.data
}

export const getHotPlaylists = async () => {
  const response = await instance.get('/playlist/hot')
  return response.data
}

export const getDailyRecommend = async () => {
  const response = await instance.get('/daily-recommend')
  return response.data
}

export const aiChat = async (message: string, lyric?: string, songName?: string) => {
  const response = await instance.get('/ai/chat', {
    params: { message, lyric, songName }
  })
  return response.data
}

export const login = async (data: { username?: string; password?: string; type?: string; cookie?: string }) => {
  const response = await instance.post('/login', data)
  return response.data
}
