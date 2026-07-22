import{d as g,c as p,a as e,b as c,u as a,g as _,m as k,t as C,A as M,w as b,v as q,B as Q,i as r,E as l,h as w,l as t}from"./index-yP2rzMTC.js";import{M as I}from"./music-BY1CKqjf.js";import{c as d,_ as E}from"./_plugin-vue_export-helper-C-eSnniz.js";/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z=d("ArrowRightIcon",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B=d("CheckIcon",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=d("CookieIcon",[["path",{d:"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5",key:"laymnq"}],["path",{d:"M8.5 8.5v.01",key:"ue8clq"}],["path",{d:"M16 15.5v.01",key:"14dtrp"}],["path",{d:"M12 12v.01",key:"u5ubse"}],["path",{d:"M11 17v.01",key:"1hyl5a"}],["path",{d:"M7 14v.01",key:"uct60s"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S=d("CopyIcon",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]),V={class:"login-container"},A={class:"login-card"},L={class:"logo-section"},T={class:"logo-circle"},N={class:"cookie-guide"},j={class:"guide-icon"},D={class:"form-group"},R={class:"input-wrapper"},F=["disabled"],P={key:0},U={key:1},G=g({__name:"Login",setup(H){const u=w(),o=r(""),i=r(!1),n=r(!1),y=async()=>{if(!o.value.trim()){l.warning("请输入QQ音乐Cookie");return}i.value=!0;try{localStorage.setItem("qqMusicCookie",o.value),l.success("登录成功！"),u.push("/")}catch{l.error("网络错误，请稍后重试")}finally{i.value=!1}},f=()=>{navigator.clipboard.writeText(`(() => {
  const fields = ['uin', 'skey', 'qqmusic_key', 'pskey', 'pt2token', 'ptcz', 'QMusic_uin', 'QMusic_key', 'qzone_passtoken', 'p_skey'];
  let allCookies = document.cookie.split(';').map(c => c.trim());
  
  try {
    const iframe = document.createElement('iframe');
    iframe.src = 'https://y.qq.com/';
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    setTimeout(() => {
      const iframeCookies = iframe.contentDocument?.cookie || '';
      if (iframeCookies) {
        allCookies = [...allCookies, ...iframeCookies.split(';').map(c => c.trim())];
      }
      document.body.removeChild(iframe);
    }, 2000);
  } catch(e) {}
  
  const cookieMap = new Map();
  allCookies.forEach(c => {
    const [name, ...valueParts] = c.split('=');
    const value = valueParts.join('=');
    if (name && value) {
      cookieMap.set(name.trim(), value);
    }
  });
  
  const result = fields.map(f => {
    const value = cookieMap.get(f);
    return value ? f + '=' + value : '';
  }).filter(Boolean).join('; ');
  
  console.log('%c=== QQ音乐Cookie ===', 'color: #1db954; font-weight: bold;');
  console.log(result);
  console.log('%c请手动复制上面的Cookie字符串', 'color: #ffc107;');
  
  const textarea = document.createElement('textarea');
  textarea.value = result;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    console.log('%c✓ 已复制到剪贴板', 'color: #1db954;');
  } catch(err) {
    console.log('%c⚠ 复制失败，请手动选择上方的Cookie', 'color: #ff5722;');
  }
  document.body.removeChild(textarea);
  
  return result;
})()`).then(()=>{n.value=!0,setTimeout(()=>{n.value=!1},2e3)})},x=()=>{localStorage.setItem("qqMusicCookie",""),l.info("已进入体验模式，部分歌曲可能无法播放"),u.push("/")};return(v,s)=>(t(),p("div",V,[e("div",A,[e("div",L,[e("div",T,[c(a(I))]),s[1]||(s[1]=e("h1",null,"QQ音乐一起听",-1)),s[2]||(s[2]=e("p",null,"与AI一起听歌，感受音乐的魅力",-1))]),e("div",N,[e("div",j,[c(a(m))]),s[3]||(s[3]=_('<h3 data-v-86e60048>获取QQ音乐Cookie（4步搞定）</h3><div class="guide-steps" data-v-86e60048><div class="step" data-v-86e60048><span class="step-number" data-v-86e60048>1</span><span data-v-86e60048>打开 <a href="https://y.qq.com" target="_blank" data-v-86e60048>QQ音乐网页版</a></span></div><div class="step" data-v-86e60048><span class="step-number" data-v-86e60048>2</span><span data-v-86e60048>登录你的QQ音乐账号（支持绿钻）</span></div><div class="step" data-v-86e60048><span class="step-number" data-v-86e60048>3</span><span data-v-86e60048>按 F12 打开开发者工具，切换到 <strong data-v-86e60048>Application</strong> 标签</span></div><div class="step" data-v-86e60048><span class="step-number" data-v-86e60048>4</span><span data-v-86e60048>左侧找到 <strong data-v-86e60048>Cookies</strong> → <strong data-v-86e60048>https://y.qq.com</strong></span><div class="cookie-fields" data-v-86e60048><span class="field" data-v-86e60048>uin</span><span class="field" data-v-86e60048>skey</span><span class="field" data-v-86e60048>qqmusic_key</span><span class="field" data-v-86e60048>pskey</span><span class="field" data-v-86e60048>pt2token</span><span class="field" data-v-86e60048>ptcz</span><span class="field" data-v-86e60048>QMusic_uin</span><span class="field" data-v-86e60048>QMusic_key</span></div><span class="tip-text" data-v-86e60048>复制这些字段的值，格式：uin=xxx; skey=xxx; qqmusic_key=xxx; pskey=xxx; pt2token=xxx; ptcz=xxx; QMusic_uin=xxx; QMusic_key=xxx</span></div></div><div class="cookie-tips" data-v-86e60048><p data-v-86e60048><strong data-v-86e60048>💡 小贴士：</strong>点击下方按钮复制指令，然后在QQ音乐页面的F12控制台中粘贴运行，即可自动获取并复制所有需要的Cookie字段。</p></div>',3)),e("button",{class:"copy-btn",onClick:f},[n.value?(t(),k(a(B),{key:1})):(t(),k(a(S),{key:0})),e("span",null,C(n.value?"已复制指令":"复制获取Cookie指令"),1)])]),e("form",{class:"login-form",onSubmit:M(y,["prevent"])},[e("div",D,[e("div",R,[c(a(m),{class:"input-icon"}),b(e("textarea",{"onUpdate:modelValue":s[0]||(s[0]=h=>o.value=h),placeholder:"粘贴格式：uin=xxx; skey=xxx; qqmusic_key=xxx",rows:"3"},null,512),[[q,o.value]])])]),e("button",{type:"submit",class:"login-btn",disabled:i.value},[i.value?(t(),p("span",P,"登录中...")):(t(),p("span",U,"开始一起听")),c(a(z))],8,F)],32),e("button",{class:"quick-start-btn",onClick:x},[...s[4]||(s[4]=[e("span",null,"跳过登录，直接体验",-1)])]),s[5]||(s[5]=e("p",{class:"tips"},[e("span",{class:"tip-icon"},"*"),Q(" Cookie仅用于获取播放链接，不会上传到服务器 ")],-1))])]))}}),W=E(G,[["__scopeId","data-v-86e60048"]]);export{W as default};
