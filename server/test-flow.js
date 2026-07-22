const axios = require('axios')

const cookie = 'pgv_pvid=7944134976; fqm_pvqid=b91e4be5-b27b-4a54-a617-b394eb2a4b9e; fqm_sessionid=b133c4e4-15b6-41c9-8498-12ffa054a9de; pgv_info=ssid=s8329556180; ts_uid=3792962359; _qpsvr_localtk=0.21497491375025535; ptui_loginuin=1428637428; RK=K/J7ziHwae; ptcz=eedbc56fee4c7815870fc8f616b10407fd65b01f84175ba373a8a13d60338374; login_type=1; tmeLoginType=2; wxunionid=; psrf_access_token_expiresAt=1789912713; psrf_qqopenid=B08AD2359B8FC791891981FC72C79551; qqmusic_key=Q_H_L_63k3N45vKqNV-Xa2vdsdpqUDmGko1y3K5qd-raYV5RYXQ9VQGn5oybtFBwmQHfmgDSdnAZ0VezajY5De9kkZ5uFgv; euin=oKvANeCi7ivANn**; qm_keyst=Q_H_L_63k3N45vKqNV-Xa2vdsdpqUDmGko1y3K5qd-raYV5RYXQ9VQGn5oybtFBwmQHfmgDSdnAZ0VezajY5De9kkZ5uFgv; music_ignore_pskey=202306271436Hn@vBj; wxopenid=; uin=1428637428; psrf_qqaccess_token=7570BC3EAB86388C9AAB23E2A4F87B62; psrf_musickey_createtime=1784728713; wxrefresh_token=; psrf_qqrefresh_token=47961DF4C0978C45BEB4DF749CF0B465; psrf_qqunionid=5E5A11DCBCD6533692D240171BAF5D42'

async function test() {
  // 1. 获取播放链接
  console.log('=== 1. 获取播放链接 ===')
  const urlRes = await axios.get('http://localhost:3000/api/song/url?id=0039MnYb0qxYhV', {
    headers: { 'X-QMusic-Cookie': cookie }
  })
  console.log('result:', urlRes.data.data.result)
  console.log('url:', urlRes.data.data.url ? urlRes.data.data.url.substring(0, 80) + '...' : '空')

  const audioUrl = urlRes.data.data.url
  if (!audioUrl) {
    console.log('!!! 没有获取到播放URL')
    return
  }

  // 2. 测试音频代理
  console.log('\n=== 2. 测试音频代理 ===')
  const encoded = encodeURIComponent(audioUrl)
  try {
    const proxyRes = await axios.get('http://localhost:3000/api/audio/proxy?url=' + encoded, {
      headers: { 'X-QMusic-Cookie': cookie },
      responseType: 'arraybuffer',
      timeout: 30000
    })
    console.log('代理状态:', proxyRes.status)
    console.log('Content-Type:', proxyRes.headers['content-type'])
    console.log('数据大小:', proxyRes.data.byteLength, '字节')
  } catch (e) {
    console.log('代理错误:', e.message)
    if (e.response) {
      console.log('错误状态:', e.response.status)
      console.log('错误数据大小:', e.response.data?.byteLength || e.response.data?.length)
    }
  }
}

test().catch(e => console.log('测试异常:', e.message))
