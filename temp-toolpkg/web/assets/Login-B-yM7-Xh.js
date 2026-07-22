import{d as m,c as p,a,b as c,u as e,g as h,m as v,t as _,A as M,w as q,v as Q,B as C,i as f,E as l,h as w,l as t}from"./index-BSAOHd3r.js";import{M as I}from"./music-CdhRUEk4.js";import{c as d,_ as B}from"./_plugin-vue_export-helper-QddkOezq.js";/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S=d("ArrowRightIcon",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V=d("CheckIcon",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=d("CookieIcon",[["path",{d:"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5",key:"laymnq"}],["path",{d:"M8.5 8.5v.01",key:"ue8clq"}],["path",{d:"M16 15.5v.01",key:"14dtrp"}],["path",{d:"M12 12v.01",key:"u5ubse"}],["path",{d:"M11 17v.01",key:"1hyl5a"}],["path",{d:"M7 14v.01",key:"uct60s"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z=d("CopyIcon",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]),A={class:"login-container"},L={class:"login-card"},T={class:"logo-section"},E={class:"logo-circle"},N={class:"cookie-guide"},R={class:"guide-icon"},j={class:"form-group"},D={class:"input-wrapper"},F=["disabled"],U={key:0},W={key:1},G=m({__name:"Login",setup(H){const r=w(),o=f(""),i=f(!1),n=f(!1),b=async()=>{if(!o.value.trim()){l.warning("请输入QQ音乐Cookie");return}i.value=!0;try{localStorage.setItem("qqMusicCookie",o.value),l.success("登录成功！"),r.push("/")}catch{l.error("网络错误，请稍后重试")}finally{i.value=!1}},x=()=>{navigator.clipboard.writeText(`(() => {
  const fields = ['uin', 'skey', 'qqmusic_key', 'pskey', 'pt2token', 'ptcz', 'QMusic_uin', 'QMusic_key'];
  const cookies = document.cookie.split(';').map(c => c.trim());
  const result = fields.map(f => {
    const cookie = cookies.find(c => c.startsWith(f + '='));
    return cookie || '';
  }).filter(Boolean).join('; ');
  console.log('=== QQ音乐Cookie ===');
  console.log(result);
  if (navigator.clipboard) {
    navigator.clipboard.writeText(result).then(() => console.log('✓ 已自动复制到剪贴板'));
  }
  return result;
})()`).then(()=>{n.value=!0,setTimeout(()=>{n.value=!1},2e3)})},y=()=>{localStorage.setItem("qqMusicCookie",""),l.info("已进入体验模式，部分歌曲可能无法播放"),r.push("/")};return(u,s)=>(t(),p("div",A,[a("div",L,[a("div",T,[a("div",E,[c(e(I))]),s[1]||(s[1]=a("h1",null,"QQ音乐一起听",-1)),s[2]||(s[2]=a("p",null,"与AI一起听歌，感受音乐的魅力",-1))]),a("div",N,[a("div",R,[c(e(k))]),s[3]||(s[3]=h('<h3 data-v-ff57b3ae>获取QQ音乐Cookie（4步搞定）</h3><div class="guide-steps" data-v-ff57b3ae><div class="step" data-v-ff57b3ae><span class="step-number" data-v-ff57b3ae>1</span><span data-v-ff57b3ae>打开 <a href="https://y.qq.com" target="_blank" data-v-ff57b3ae>QQ音乐网页版</a></span></div><div class="step" data-v-ff57b3ae><span class="step-number" data-v-ff57b3ae>2</span><span data-v-ff57b3ae>登录你的QQ音乐账号（支持绿钻）</span></div><div class="step" data-v-ff57b3ae><span class="step-number" data-v-ff57b3ae>3</span><span data-v-ff57b3ae>按 F12 打开开发者工具，切换到 <strong data-v-ff57b3ae>Application</strong> 标签</span></div><div class="step" data-v-ff57b3ae><span class="step-number" data-v-ff57b3ae>4</span><span data-v-ff57b3ae>左侧找到 <strong data-v-ff57b3ae>Cookies</strong> → <strong data-v-ff57b3ae>https://y.qq.com</strong></span><div class="cookie-fields" data-v-ff57b3ae><span class="field" data-v-ff57b3ae>uin</span><span class="field" data-v-ff57b3ae>skey</span><span class="field" data-v-ff57b3ae>qqmusic_key</span><span class="field" data-v-ff57b3ae>pskey</span><span class="field" data-v-ff57b3ae>pt2token</span><span class="field" data-v-ff57b3ae>ptcz</span><span class="field" data-v-ff57b3ae>QMusic_uin</span><span class="field" data-v-ff57b3ae>QMusic_key</span></div><span class="tip-text" data-v-ff57b3ae>复制这些字段的值，格式：uin=xxx; skey=xxx; qqmusic_key=xxx; pskey=xxx; pt2token=xxx; ptcz=xxx; QMusic_uin=xxx; QMusic_key=xxx</span></div></div><div class="cookie-tips" data-v-ff57b3ae><p data-v-ff57b3ae><strong data-v-ff57b3ae>💡 小贴士：</strong>点击下方按钮复制指令，然后在QQ音乐页面的F12控制台中粘贴运行，即可自动获取并复制所有需要的Cookie字段。</p></div>',3)),a("button",{class:"copy-btn",onClick:x},[n.value?(t(),v(e(V),{key:1})):(t(),v(e(z),{key:0})),a("span",null,_(n.value?"已复制指令":"复制获取Cookie指令"),1)])]),a("form",{class:"login-form",onSubmit:M(b,["prevent"])},[a("div",j,[a("div",D,[c(e(k),{class:"input-icon"}),q(a("textarea",{"onUpdate:modelValue":s[0]||(s[0]=g=>o.value=g),placeholder:"粘贴格式：uin=xxx; skey=xxx; qqmusic_key=xxx",rows:"3"},null,512),[[Q,o.value]])])]),a("button",{type:"submit",class:"login-btn",disabled:i.value},[i.value?(t(),p("span",U,"登录中...")):(t(),p("span",W,"开始一起听")),c(e(S))],8,F)],32),a("button",{class:"quick-start-btn",onClick:y},[...s[4]||(s[4]=[a("span",null,"跳过登录，直接体验",-1)])]),s[5]||(s[5]=a("p",{class:"tips"},[a("span",{class:"tip-icon"},"*"),C(" Cookie仅用于获取播放链接，不会上传到服务器 ")],-1))])]))}}),P=B(G,[["__scopeId","data-v-ff57b3ae"]]);export{P as default};
