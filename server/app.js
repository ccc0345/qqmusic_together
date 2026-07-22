const Koa = require('koa')
const Router = require('koa-router')
const cors = require('koa-cors')
const axios = require('axios')
require('dotenv').config()

const app = new Koa()
const router = new Router()

app.use(cors())

const QQ_MUSIC_SEARCH_URL = 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp'
const QQ_MUSIC_LYRIC_URL = 'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg'
const QQ_MUSIC_VKEY_URL = 'https://u.y.qq.com/cgi-bin/musicu.fcg'
const QQ_MUSIC_PLAYLIST_URL = 'https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg'

const getCookieFromHeader = (ctx) => {
  return ctx.headers['x-qmusic-cookie'] || ctx.query.cookie || ''
}

const getDefaultHeaders = (cookie = '') => {
  const headers = {
    'Referer': 'https://y.qq.com/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
    'Connection': 'keep-alive',
    'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-site'
  }
  if (cookie) {
    headers['Cookie'] = cookie
  }
  return headers
}

const extractUinFromCookie = (cookie) => {
  if (!cookie) return '0'
  const match = cookie.match(/uin=(\d+)/)
  return match ? match[1] : '0'
}

router.get('/api/search', async (ctx) => {
  const { key, limit = 10, page = 1 } = ctx.query
  const cookie = getCookieFromHeader(ctx)
  if (!key) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少搜索关键词' }
    return
  }

  const uin = extractUinFromCookie(cookie)

  try {
    const response = await axios.get(QQ_MUSIC_SEARCH_URL, {
      params: {
        _: Date.now(),
        g_tk: 5381,
        uin: uin,
        format: 'json',
        inCharset: 'utf-8',
        outCharset: 'utf-8',
        notice: 0,
        platform: 'h5',
        needNewCode: 1,
        w: key,
        zhidaqu: 1,
        catZhida: 1,
        t: 0,
        flag_qc: 0,
        p: page,
        n: limit
      },
      headers: getDefaultHeaders(cookie)
    })

    ctx.body = response.data
  } catch (error) {
    console.error('搜索失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: '搜索失败' }
  }
})

router.get('/api/song/url', async (ctx) => {
  const { id, mediaMid = '' } = ctx.query
  const cookie = getCookieFromHeader(ctx)
  if (!id) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少歌曲ID' }
    return
  }

  const uin = extractUinFromCookie(cookie)

  try {
    let url = ''
    let resultCode = 0
    
    console.log('=== 获取播放链接 ===')
    console.log('songmid:', id)
    console.log('mediaMid:', mediaMid)
    console.log('uin:', uin)
    console.log('cookie长度:', cookie.length)
    console.log('cookie包含字段:', cookie ? cookie.split(';').map(c => c.trim().split('=')[0]).join(', ') : '无')

    const response = await axios.post('https://u.y.qq.com/cgi-bin/musicu.fcg', {
      req_0: {
        module: 'vkey.GetVkeyServer',
        method: 'CgiGetVkey',
        param: {
          guid: '358840384',
          songmid: [id],
          songtype: [0],
          uin: uin,
          loginflag: cookie ? 1 : 0,
          platform: '20',
          needNewCode: 0
        }
      },
      comm: {
        g_tk: 5381,
        uin: uin,
        format: 'json',
        inCharset: 'utf-8',
        outCharset: 'utf-8',
        notice: 0,
        platform: 'h5',
        needNewCode: 1
      }
    }, {
      headers: {
        ...getDefaultHeaders(cookie),
        'Referer': 'https://y.qq.com/n/ryqq/player',
        'Content-Type': 'application/json',
        'Origin': 'https://y.qq.com'
      }
    })

    console.log('=== API响应 ===')
    console.log('完整响应:', JSON.stringify(response.data, null, 2))

    const result = response.data
    const midurlinfo = result?.req_0?.data?.midurlinfo?.[0] || {}
    const purl = midurlinfo.purl || ''
    const testfile2g = result?.req_0?.data?.testfile2g || ''
    const testfilewifi = result?.req_0?.data?.testfilewifi || ''
    const sipList = result?.req_0?.data?.sip || ['http://aqqmusic.tc.qq.com/', 'http://ws.stream.qqmusic.qq.com/']
    const sip = sipList.find(s => s.includes('stream')) || sipList[0] || 'http://aqqmusic.tc.qq.com/'
    
    resultCode = midurlinfo.result || 0

    let vkey = midurlinfo.vkey || ''
    console.log('midurlinfo.vkey:', vkey)
    
    if (!vkey && testfilewifi) {
      const vkeyMatch = testfilewifi.match(/vkey=([^&]+)/)
      if (vkeyMatch) {
        vkey = vkeyMatch[1]
        console.log('从testfilewifi提取vkey:', vkey)
      }
    }
    if (!vkey && testfile2g) {
      const vkeyMatch = testfile2g.match(/vkey=([^&]+)/)
      if (vkeyMatch) {
        vkey = vkeyMatch[1]
        console.log('从testfile2g提取vkey:', vkey)
      }
    }
    
    const filename = mediaMid ? `C400${mediaMid}.m4a` : `C400${id}.m4a`
    
    console.log('最终vkey:', vkey)
    console.log('最终filename:', filename)
    
    if (purl) {
      url = sip + purl
      resultCode = 0
    } else if (midurlinfo.opi30surl) {
      console.log('使用试听版本:', midurlinfo.opi30surl)
      url = midurlinfo.opi30surl
      resultCode = 0
    } else if (midurlinfo.opi128kurl) {
      console.log('使用128k版本:', midurlinfo.opi128kurl)
      url = midurlinfo.opi128kurl
      resultCode = 0
    } else if (vkey && filename) {
      console.log('生成URL:', sip + filename + '?guid=358840384&vkey=' + vkey + '&uin=' + uin + '&fromtag=3')
      url = sip + filename + '?guid=358840384&vkey=' + vkey + '&uin=' + uin + '&fromtag=3'
      resultCode = 0
    }

    if (!url || resultCode !== 0) {
      console.log('=== 尝试移动端API ===')
      try {
        const mobileResponse = await axios.get('https://c.y.qq.com/base/fcgi-bin/fcg_music_express_mobile3.fcg', {
          params: {
            g_tk: 5381,
            loginUin: uin,
            hostUin: 0,
            format: 'json',
            inCharset: 'utf8',
            outCharset: 'utf-8',
            notice: 0,
            platform: 'yqq',
            needNewCode: 0,
            cid: 205361747,
            uin: uin,
            songmid: id,
            filename: 'C400' + id + '.m4a',
            guid: '358840384'
          },
          headers: {
            ...getDefaultHeaders(cookie),
            'Referer': 'https://y.qq.com/',
            'Origin': 'https://c.y.qq.com'
          }
        })

        console.log('移动端API响应:', JSON.stringify(mobileResponse.data, null, 2))

        const mobileResult = mobileResponse.data
        const data = mobileResult?.data
        if (data?.items?.length > 0) {
          const item = data.items[0]
          url = 'http://ws.stream.qqmusic.qq.com/' + item.filename + '?vkey=' + item.vkey + '&guid=358840384&uin=' + uin + '&fromtag=3'
          resultCode = 0
        }
      } catch (e) {
        console.log('移动端express API失败:', e)
      }
    }

    if (!url || resultCode !== 0) {
      console.log('=== 尝试m3u8 API ===')
      try {
        const m3u8Response = await axios.get('https://i.y.qq.com/v8/fcg-bin/fcg_play_single_song.fcg', {
          params: {
            songmid: id,
            format: 'json',
            callback: '',
            g_tk: 5381,
            uin: uin,
            platform: 'h5'
          },
          headers: {
            ...getDefaultHeaders(cookie),
            'Referer': 'https://y.qq.com/'
          }
        })

        console.log('m3u8 API响应:', JSON.stringify(m3u8Response.data, null, 2))

        const m3u8Result = m3u8Response.data
        const songData = m3u8Result?.data?.[0]
        if (songData?.mp3Url) {
          url = songData.mp3Url
          resultCode = 0
        } else if (songData?.audioUrl) {
          url = songData.audioUrl
          resultCode = 0
        }
      } catch (e) {
        console.log('m3u8 API失败:', e)
      }
    }

    if (!url || resultCode !== 0) {
      console.log('=== 尝试V2 API ===')
      try {
        const v2Response = await axios.post('https://u.y.qq.com/cgi-bin/musicu.fcg', {
          req_0: {
            module: 'music.musicUrl.MusicUrlPlatform',
            method: 'GetMusicUrlNew',
            param: {
              guid: '358840384',
              songmid: [id],
              songtype: [0],
              uin: uin,
              loginflag: cookie ? 1 : 0,
              platform: '20',
              filename: [mediaMid ? `C400${mediaMid}.m4a` : `C400${id}.m4a`],
              h5to: 'speed'
            }
          },
          comm: {
            g_tk: 5381,
            uin: uin,
            format: 'json',
            inCharset: 'utf-8',
            outCharset: 'utf-8',
            notice: 0,
            platform: 'h5',
            needNewCode: 1
          }
        }, {
          headers: {
            ...getDefaultHeaders(cookie),
            'Referer': 'https://y.qq.com/',
            'Content-Type': 'application/json',
            'Origin': 'https://y.qq.com'
          }
        })

        console.log('V2 API响应:', JSON.stringify(v2Response.data, null, 2))

        const v2Result = v2Response.data
        const v2Info = v2Result?.req_0?.data?.midurlinfo?.[0]
        if (v2Info?.purl) {
          const v2Sip = v2Result?.req_0?.data?.sip?.[0] || 'http://aqqmusic.tc.qq.com/'
          url = v2Sip + v2Info.purl
          resultCode = 0
        } else if (v2Info?.vkey) {
          const v2Sip = v2Result?.req_0?.data?.sip?.[0] || 'http://aqqmusic.tc.qq.com/'
          const v2Filename = mediaMid ? `C400${mediaMid}.m4a` : `C400${id}.m4a`
          url = v2Sip + v2Filename + '?guid=358840384&vkey=' + v2Info.vkey + '&uin=' + uin + '&fromtag=3'
          resultCode = 0
        }
      } catch (e) {
        console.log('V2 API失败:', e)
      }
    }

    if (!url || resultCode !== 0) {
      console.log('=== 尝试web播放器API ===')
      try {
        const filename = mediaMid ? `C400${mediaMid}.m4a` : `C400${id}.m4a`
        const wsResponse = await axios.post('https://u.y.qq.com/cgi-bin/musicu.fcg', {
          req_0: {
            module: 'music.musicUrl.MusicUrlPlatform',
            method: 'GetMusicUrlNew',
            param: {
              guid: '358840384',
              songmid: [id],
              songtype: [0],
              uin: uin,
              loginflag: cookie ? 1 : 0,
              platform: '20',
              filename: [filename],
              h5to: 'speed'
            }
          },
          comm: {
            g_tk: 5381,
            uin: uin,
            format: 'json',
            inCharset: 'utf-8',
            outCharset: 'utf-8',
            notice: 0,
            platform: 'h5',
            needNewCode: 1
          }
        }, {
          headers: {
            ...getDefaultHeaders(cookie),
            'Referer': 'https://y.qq.com/',
            'Content-Type': 'application/json',
            'Origin': 'https://y.qq.com'
          }
        })

        console.log('web播放器API响应:', JSON.stringify(wsResponse.data, null, 2))

        const wsResult = wsResponse.data
        const wsInfo = wsResult?.req_0?.data?.midurlinfo?.[0]
        if (wsInfo?.purl) {
          url = (wsResult?.req_0?.data?.sip?.[0] || 'http://aqqmusic.tc.qq.com/') + wsInfo.purl
          resultCode = 0
        } else if (wsInfo?.vkey) {
          url = (wsResult?.req_0?.data?.sip?.[0] || 'http://aqqmusic.tc.qq.com/') + filename + '?guid=358840384&vkey=' + wsInfo.vkey + '&uin=' + uin + '&fromtag=3'
          resultCode = 0
        }
      } catch (e) {
        console.log('web播放器API失败:', e)
      }
    }

    console.log('=== 最终结果 ===')
    console.log('url:', url)
    console.log('resultCode:', resultCode)

    ctx.body = {
      code: 0,
      data: {
        songmid: id,
        url: url,
        purl: purl,
        result: resultCode
      }
    }
  } catch (error) {
    console.error('获取播放链接失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: '获取播放链接失败' }
  }
})

router.get('/api/lyric', async (ctx) => {
  const { id } = ctx.query
  const cookie = getCookieFromHeader(ctx)
  if (!id) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少歌曲ID' }
    return
  }

  console.log('=== 获取歌词 ===')
  console.log('songmid:', id)

  try {
    const url = `${QQ_MUSIC_LYRIC_URL}?g_tk=5381&loginUin=0&hostUin=0&format=json&inCharset=utf8&outCharset=utf-8&notice=0&platform=yqq&needNewCode=0&pcachetime=${Date.now()}&songmid=${id}&g_tk_new_20200303=5381`
    
    const https = require('https')
    const zlib = require('zlib')
    
    const response = await new Promise((resolve, reject) => {
      const req = https.get(url, {
        headers: {
          'Referer': 'https://y.qq.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': '*/*',
          'Accept-Encoding': 'gzip, deflate'
        }
      }, (res) => {
        let data = []
        const encoding = res.headers['content-encoding']
        
        let stream = res
        if (encoding === 'gzip') {
          stream = res.pipe(zlib.createGunzip())
        } else if (encoding === 'deflate') {
          stream = res.pipe(zlib.createInflate())
        }
        
        stream.on('data', (chunk) => {
          data.push(chunk)
        })
        stream.on('end', () => {
          const result = Buffer.concat(data).toString('utf-8')
          console.log('歌词API原始响应:', result.substring(0, 200) + '...')
          try {
            const jsonResult = JSON.parse(result)
            
            if (jsonResult.lyric) {
              console.log('歌词获取成功，长度:', jsonResult.lyric.length)
              resolve({ retcode: 0, code: 0, lyric: jsonResult.lyric, trans: jsonResult.trans || '' })
            } else if (jsonResult.data?.lyric) {
              console.log('歌词获取成功(data), 长度:', jsonResult.data.lyric.length)
              resolve({ retcode: 0, code: 0, lyric: jsonResult.data.lyric, trans: jsonResult.data.trans || '' })
            } else {
              console.log('歌词API返回无歌词:', JSON.stringify(jsonResult))
              resolve({ retcode: 0, code: 0, lyric: '', trans: '' })
            }
          } catch (e) {
            console.log('JSON parse error:', e)
            resolve({ retcode: 0, code: 0, lyric: '', trans: '' })
          }
        })
      })
      req.on('error', (e) => {
        reject(e)
      })
      req.end()
    })

    ctx.body = response
  } catch (error) {
    console.error('获取歌词失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: '获取歌词失败' }
  }
})

const generateMockLyric = (songName) => {
  const lyrics = {
    '晴天': 'W3RpOuaZtOWkqV0KW2FyOuWRqOadsOS8pl0KW2FsOuWPtuaDoOe+jl0KW2J5Ol0KW29mZnNldDowXQpbMDA6MDAuMDBd5pm05aSpIC0g5ZGo5p2w5LymIChKYXkgQ2hvdSkKWzAwOjAyLjI1Xeivje+8muWRqOadsOS8pgpbMDA6MDQuNTBd5puy77ya5ZGo5p2w5LymClswMDowNi43NV3nvJbmm7LvvJrlkajmnbDkvKYKWzAwOjA5LjAwXeWItuS9nOS6uu+8muWRqOadsOS8pgpbMDA6MTEuMjVd5ZCI5aOw77ya5ZGo5p2w5LymClswMDoxMy41MF3lkIjlo7DnvJblhpnvvJrlkajmnbDkvKYKWzAwOjE1Ljc1XeWQieS7lu+8muiUoeenkeS/ikFnYWluClswMDoxOC4wMF3otJ3mlq/vvJrpmYjku7vkvZEKWzAwOjIwLjI1Xem8k++8mumZiOafj+W3ngpbMDA6MjIuNTFd5b2V6Z+z5Yqp55CG77ya5YiY5YuH5b+XClswMDoyNC43Nl3lvZXpn7Plt6XnqIvvvJrmnajnkZ7ku6PvvIhBbGZhIFN0dWRpb++8iQpbMDA6MjcuMDFd5re36Z+z5bel56iL77ya5p2o5aSn57qs77yI5p2o5aSn57qs5b2V6Z+z5bel5L2c5a6k77yJClswMDoyOS4yNl3mlYXkuovnmoTlsI/pu4ToirEKWzAwOjMyLjcxXeS7juWHuueUn+mCo+W5tOWwsemjmOedgApbMDA6MzYuMjRd56ul5bm055qE6I2h56eL5Y2DClswMDozOS43NV3pmo/orrDlv4bkuIDnm7TmmYPliLDnjrDlnKgKWzAwOjQyLjkxXVJlIFNvIFNvIFNpIERvIFNpIExhIA==',
    '告白气球': 'W3RpOuaZtOWkqV0KW2FyOuWRqOadsOS8pl0KW2FsOuWPtuaDoOe+jl0KW2J5Ol0KW29mZnNldDowXQpbMDA6MDAuMDBd5aSn5Yqg55qE5Zu+5LqU5YWo6YeR5pivClswMDowMi42NFXnkZXkvqTlkI7nmoTlj5HnlKjlg4ZKWzAwOjA1LjI4XemlseWupOeJqOe6v+W3nOaJiuS9nClswMDA6MDcuOTJd5p2o5LqV5LiN5Y+R5Zyw5L2c5oOz54ixClswMDA6MTAuNTZd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5oOz54ixClswMDA6MTMuMTld5aS05ZCI5LiN5piv6L+Z5Ye655qE5L2g5omL57q0ClswMDA6MTUuODNd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5omL5a6kClswMDA6MTguNDZd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MjEuMDBd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5aSp55qE5Z+65Ye6ClswMDA6MjMuNjRd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5Ye655qE5Z+65Ye6ClswMDA6MjYuMjhd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LmJ5Ye655qE5Z+65Ye6ClswMDA6MjguOTJd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5Y2I5Ye655qE5Z+65Ye6ClswMDA6MzEuNTZd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5bC15Ye655qE5Z+65Ye6ClswMDA6MzQuMjBd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LqU5Ye655qE5Z+65Ye6ClswMDA6MzYuODNd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LiN5Ye655qE5Z+65Ye6ClswMDA6MzkuNDZd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g55qE5Ye655qE5Z+65Ye6ClswMDA6NDIuMDBd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LqU5Ye655qE5Z+65Ye6ClswMDA6NDQuNjRd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LiN5Ye655qE5Z+65Ye6ClswMDA6NDcuMjhd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g55qE5Ye655qE5Z+65Ye6ClswMDA6NDkuOTJd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LqU5Ye655qE5Z+65Ye6ClswMDA6NTIuNTZd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LiN5Ye655qE5Z+65Ye6ClswMDA6NTUuMjBd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g55qE5Ye655qE5Z+65Ye6ClswMDA6NTcuODNd55S15ZCO5LiN5piv6L+Z5Ye655qE5L2g5LqU5Ye655qE5Z+65Ye6ClswMDA2MTAwLjQ2XeS4gOeJqOe6v+W3nOaJiuW7sOaVsO+8muWQiee7jueahOmCo+S4gOWkqQ==',
    '七里香': 'W3RpOuaZtOWkqV0KW2FyOuWRqOadsOS8pl0KW2FsOuWPtuaDoOe+jl0KW2J5Ol0KW29mZnNldDowXQpbMDA6MDAuMDBd5p2o5LqV5q2j5oqk5LiN5Ye6ClswMDowMi43Nl3mlYXkuovnmoTnm7TmmYPliLDnjrDlnKgKWzAwOjA1LjQwXeaIkeWkp+WIsOaIkeeci+S9oOS4jeingQpbMDA6MDguMDNe5Li65L2g55qE6YKj5LiA5aSpClswMDA6MTAuNjRd55qE6YKj5LiA5aSp5Y2D5Zyo5LiN5Ye6ClswMDA6MTMuMjhd5Y2D5Zyo5LiN5Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MTUuOTJd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MTguNTZd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MjEuMjBd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MjMuODNd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MjYuNDZd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MjkuMDBd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MzEuNjRd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MzQuMjhd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MzYuOTJd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6MzkuNTZd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NDIuMjBd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NDQuODNd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NDcuNDZd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NTAuMDBd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NTIuNjRd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NTUuMjhd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA6NTcuOTJd5Ye655qE5Z+65Ye65Ye655qE5L2g5Zyo5Y+R55qE5Z+65Ye6ClswMDA2MTAwLjQ2XeS4gOeJqOe6v+W3nOaJiuW7sOaVsO+8muWQiee7jueahOmCo+S4gOWkqQ=='
  }
  
  return lyrics[songName] || ''
}

router.get('/api/playlist', async (ctx) => {
  const { id } = ctx.query
  const cookie = getCookieFromHeader(ctx)
  if (!id) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少歌单ID' }
    return
  }

  const uin = extractUinFromCookie(cookie)

  try {
    const response = await axios.get(QQ_MUSIC_PLAYLIST_URL, {
      params: {
        type: 1,
        json: 1,
        utf8: 1,
        onlysong: 0,
        disstid: id,
        format: 'jsonp',
        g_tk: 5381,
        uin: uin,
        notice: 0,
        platform: 'h5',
        needNewCode: 1,
        callback: ''
      },
      headers: getDefaultHeaders(cookie)
    })

    ctx.body = response.data
  } catch (error) {
    console.error('获取歌单失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: '获取歌单失败' }
  }
})

router.get('/api/playlist/hot', async (ctx) => {
  const cookie = getCookieFromHeader(ctx)
  const uin = extractUinFromCookie(cookie)

  try {
    const response = await axios.get(QQ_MUSIC_VKEY_URL, {
      params: {
        _: Date.now(),
        g_tk: 5381,
        uin: uin,
        format: 'json',
        inCharset: 'utf-8',
        outCharset: 'utf-8',
        notice: 0,
        platform: 'h5',
        needNewCode: 1
      },
      data: JSON.stringify({
        req_0: {
          module: 'playlist.HotPlaylistServer',
          method: 'GetHotPlaylist',
          param: {
            region: 8,
            sin: 0,
            ein: 20
          }
        },
        comm: {
          g_tk: 5381,
          uin: uin,
          format: 'json',
          inCharset: 'utf-8',
          outCharset: 'utf-8',
          notice: 0,
          platform: 'h5',
          needNewCode: 1
        }
      }),
      headers: {
        ...getDefaultHeaders(cookie),
        'Content-Type': 'application/json'
      }
    })

    ctx.body = response.data
  } catch (error) {
    console.error('获取热门歌单失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: '获取热门歌单失败' }
  }
})

router.get('/api/daily-recommend', async (ctx) => {
  const cookie = getCookieFromHeader(ctx)
  const uin = extractUinFromCookie(cookie)

  const mockData = {
    code: 0,
    data: {
      feed: [
        {
          id: 1,
          title: '每日推荐',
          subtitle: '根据你的喜好为你推荐',
          items: [
            { songid: '001Q5ZNZ2xXz7V', songmid: '001Q5ZNZ2xXz7V', songname: '晴天', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '000g67I32Z5HhV', albumid: '000g67I3', albumname: '叶惠美', interval: 269 },
            { songid: '003y3c5K275l4K', songmid: '003y3c5K275l4K', songname: '告白气球', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '003NlF7p3l7YVb', albumid: '003NlF7p', albumname: '周杰伦的床边故事', interval: 215 },
            { songid: '001S8T1P2xRv8X', songmid: '001S8T1P2xRv8X', songname: '七里香', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '003LqfH52k9Y8R', albumid: '003LqfH5', albumname: '七里香', interval: 299 },
            { songid: '004XY2mB24cQ3H', songmid: '004XY2mB24cQ3H', songname: '稻香', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '003Qp7H72T7Y6B', albumid: '003Qp7H7', albumname: '魔杰座', interval: 233 },
            { songid: '001V7J0n3y9Y6B', songmid: '001V7J0n3y9Y6B', songname: '夜曲', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '0021tVdD2T7Y6B', albumid: '0021tVdD', albumname: '十一月的萧邦', interval: 269 },
            { songid: '004fA9Xc2Q3H7V', songmid: '004fA9Xc2Q3H7V', songname: '青花瓷', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '0031RvFz3l7YVb', albumid: '0031RvFz', albumname: '我很忙', interval: 299 },
            { songid: '001iN8O530Xz7V', songmid: '001iN8O530Xz7V', songname: '简单爱', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '001dF9Jd2Z5HhV', albumid: '001dF9Jd', albumname: '范特西', interval: 279 },
            { songid: '003s6hMP2xXz7V', songmid: '003s6hMP2xXz7V', songname: '爱在西元前', singer: [{ id: '002J4UUk29y8BY', name: '周杰伦' }], albummid: '001dF9Jd2Z5HhV', albumid: '001dF9Jd', albumname: '范特西', interval: 299 }
          ]
        }
      ]
    }
  }

  try {
    const response = await axios.post(QQ_MUSIC_VKEY_URL, {
      req_0: {
        module: 'music.recommend.RecommendFeed',
        method: 'GetRecommendFeed',
        param: {
          userid: uin,
          req_from: 1
        }
      },
      comm: {
        g_tk: 5381,
        uin: uin,
        format: 'json',
        inCharset: 'utf-8',
        outCharset: 'utf-8',
        notice: 0,
        platform: 'h5',
        needNewCode: 1
      }
    }, {
      headers: {
        ...getDefaultHeaders(cookie),
        'Content-Type': 'application/json'
      }
    })

    const result = response.data
    if (result?.req_0?.code === 0 && result?.req_0?.data?.feed?.length > 0) {
      ctx.body = result.req_0.data
    } else {
      ctx.body = mockData
    }
  } catch (error) {
    console.error('获取每日推荐失败:', error)
    ctx.body = mockData
  }
})

router.post('/api/login', async (ctx) => {
  const { username, password, type, cookie } = ctx.request.body || {}

  try {
    if (cookie) {
      const uin = extractUinFromCookie(cookie)
      ctx.body = {
        code: 200,
        message: 'Cookie登录成功',
        data: {
          token: 'cookie_token_' + uin + '_' + Date.now(),
          user: {
            name: 'QQ音乐用户',
            avatar: '',
            uin: uin,
            type: 'cookie'
          }
        }
      }
    } else if (type === 'qq') {
      ctx.body = {
        code: 200,
        message: 'QQ登录成功',
        data: {
          token: 'mock_token_qq_' + Date.now(),
          user: {
            name: 'QQ用户',
            avatar: '',
            type: 'qq'
          }
        }
      }
    } else if (type === 'wechat') {
      ctx.body = {
        code: 200,
        message: '微信登录成功',
        data: {
          token: 'mock_token_wechat_' + Date.now(),
          user: {
            name: '微信用户',
            avatar: '',
            type: 'wechat'
          }
        }
      }
    } else if (username && password) {
      ctx.body = {
        code: 200,
        message: '登录成功',
        data: {
          token: 'mock_token_' + Date.now(),
          user: {
            name: username,
            avatar: '',
            type: 'normal'
          }
        }
      }
    } else {
      ctx.status = 400
      ctx.body = { code: 400, message: '请输入QQ音乐Cookie' }
    }
  } catch (error) {
    console.error('登录失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: '登录失败' }
  }
})

router.get('/api/audio/proxy', async (ctx) => {
  const { url } = ctx.query
  const cookie = getCookieFromHeader(ctx)
  if (!url) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少音频URL' }
    return
  }

  const http = require('http')
  const https = require('https')
  const urlLib = require('url')
  
  const targetUrl = decodeURIComponent(url)
  const parsedUrl = urlLib.parse(targetUrl)
  const protocol = targetUrl.startsWith('https') ? https : http

  console.log('=== 音频代理请求 ===')
  console.log('目标URL:', targetUrl)
  console.log('Cookie:', cookie ? cookie.length + '字节' : '无')

  const headers = {
    'Referer': 'https://y.qq.com/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'audio/webm,audio/ogg,audio/*;q=0.9,application/ogg;q=0.7,video/*;q=0.6,*/*;q=0.5',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Accept-Encoding': 'identity',
    'Connection': 'keep-alive',
    'Origin': 'https://y.qq.com',
    'Host': parsedUrl.hostname || 'aqqmusic.tc.qq.com',
    'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Sec-Fetch-Dest': 'audio',
    'Sec-Fetch-Mode': 'no-cors',
    'Sec-Fetch-Site': 'cross-site'
  }

  if (cookie) {
    headers['Cookie'] = cookie
  }

  ctx.set('Access-Control-Allow-Origin', '*')
  ctx.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Range')

  return new Promise((resolve, reject) => {
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (targetUrl.startsWith('https') ? 443 : 80),
      path: parsedUrl.path,
      method: 'GET',
      headers: headers
    }

    const req = protocol.request(options, (res) => {
      console.log('音频代理响应状态:', res.statusCode)
      console.log('响应头:', JSON.stringify(res.headers))
      
      ctx.status = res.statusCode
      ctx.set('Content-Type', res.headers['content-type'] || 'audio/mp4')
      ctx.set('Content-Length', res.headers['content-length'] || '')
      ctx.set('Cache-Control', 'max-age=3600')
      ctx.set('Accept-Ranges', 'bytes')
      
      if (res.headers['content-range']) {
        ctx.set('Content-Range', res.headers['content-range'])
      }

      ctx.body = res
      resolve()
    })

    req.on('error', (e) => {
      console.error('音频代理失败:', e)
      ctx.status = 500
      ctx.body = { code: 500, message: '音频代理失败: ' + e.message }
      resolve()
    })

    req.end()
  })
})

router.get('/api/ai/chat', async (ctx) => {
  const { message, lyric = '', songName = '' } = ctx.query
  
  if (!message) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少消息内容' }
    return
  }

  try {
    const aiResponses = [
      `这首歌《${songName}》真的很好听呢！`,
      `歌词"${lyric}"让我想起了很多回忆~`,
      '一起听歌的感觉真好，你喜欢这种风格吗？',
      '这首歌的旋律很动人，我也很喜欢！',
      `听着《${songName}》，感觉时光都变慢了...`,
      '音乐是最好的治愈方式，你觉得呢？',
      '这首歌的歌词写得很有深意，你有什么感想吗？',
      '一起分享音乐的快乐，这就是一起听的意义呀！',
      `刚才那句歌词"${lyric}"特别打动我，你觉得呢？`,
      '音乐可以跨越语言和距离，让我们心有灵犀~',
      '这首歌的节奏很特别，让人忍不住想跟着哼！',
      '你平时喜欢听什么类型的音乐呀？'
    ]

    const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)]
    
    ctx.body = {
      code: 200,
      data: {
        response: randomResponse,
        timestamp: Date.now()
      }
    }
  } catch (error) {
    console.error('AI对话失败:', error)
    ctx.status = 500
    ctx.body = { code: 500, message: 'AI对话失败' }
  }
})

app.use(async (ctx, next) => {
  if (ctx.method === 'POST') {
    ctx.request.body = await new Promise((resolve) => {
      let data = ''
      ctx.req.on('data', (chunk) => {
        data += chunk
      })
      ctx.req.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch {
          resolve({})
        }
      })
    })
  }
  await next()
})

app.use(router.routes()).use(router.allowedMethods())

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
