import{d as g,c as p,a,b as n,u as e,g as x,m as f,t as b,A as q,w as M,v as C,B as w,i as r,E as d,h as Q,l as t}from"./index-CUdwXzSV.js";import{M as I}from"./music-BTqL6kgk.js";import{c as l,_ as S}from"./_plugin-vue_export-helper-C7tmCBe4.js";/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V=l("ArrowRightIcon",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A=l("CheckIcon",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=l("CookieIcon",[["path",{d:"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5",key:"laymnq"}],["path",{d:"M8.5 8.5v.01",key:"ue8clq"}],["path",{d:"M16 15.5v.01",key:"14dtrp"}],["path",{d:"M12 12v.01",key:"u5ubse"}],["path",{d:"M11 17v.01",key:"1hyl5a"}],["path",{d:"M7 14v.01",key:"uct60s"}]]);/**
 * @license lucide-vue-next v0.378.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B=l("CopyIcon",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]),L={class:"login-container"},E={class:"login-card"},N={class:"logo-section"},T={class:"logo-circle"},z={class:"cookie-guide"},R={class:"guide-icon"},D={class:"form-group"},j={class:"input-wrapper"},F=["disabled"],U={key:0},G={key:1},H=g({__name:"Login",setup(J){const u=Q(),o=r(""),c=r(!1),i=r(!1),y=async()=>{if(!o.value.trim()){d.warning("请输入QQ音乐Cookie");return}c.value=!0;try{localStorage.setItem("qqMusicCookie",o.value),d.success("登录成功！"),u.push("/")}catch{d.error("网络错误，请稍后重试")}finally{c.value=!1}},h=()=>{navigator.clipboard.writeText("uin=123456789; skey=abc123; qqmusic_key=xyz789").then(()=>{i.value=!0,setTimeout(()=>{i.value=!1},2e3)})},m=()=>{localStorage.setItem("qqMusicCookie",""),d.info("已进入体验模式，部分歌曲可能无法播放"),u.push("/")};return(v,s)=>(t(),p("div",L,[a("div",E,[a("div",N,[a("div",T,[n(e(I))]),s[1]||(s[1]=a("h1",null,"QQ音乐一起听",-1)),s[2]||(s[2]=a("p",null,"与AI一起听歌，感受音乐的魅力",-1))]),a("div",z,[a("div",R,[n(e(k))]),s[3]||(s[3]=x('<h3 data-v-a70fcdc9>获取QQ音乐Cookie（3步搞定）</h3><div class="guide-steps" data-v-a70fcdc9><div class="step" data-v-a70fcdc9><span class="step-number" data-v-a70fcdc9>1</span><span data-v-a70fcdc9>打开 <a href="https://y.qq.com" target="_blank" data-v-a70fcdc9>QQ音乐网页版</a></span></div><div class="step" data-v-a70fcdc9><span class="step-number" data-v-a70fcdc9>2</span><span data-v-a70fcdc9>登录你的QQ音乐账号（支持绿钻）</span></div><div class="step" data-v-a70fcdc9><span class="step-number" data-v-a70fcdc9>3</span><span data-v-a70fcdc9>F12 → Application → Cookies → 复制以下字段：</span><div class="cookie-fields" data-v-a70fcdc9><span class="field" data-v-a70fcdc9>uin</span><span class="field" data-v-a70fcdc9>skey</span><span class="field" data-v-a70fcdc9>qqmusic_key</span></div></div></div>',2)),a("button",{class:"copy-btn",onClick:h},[i.value?(t(),f(e(A),{key:1})):(t(),f(e(B),{key:0})),a("span",null,b(i.value?"已复制示例":"复制示例格式"),1)])]),a("form",{class:"login-form",onSubmit:q(y,["prevent"])},[a("div",D,[a("div",j,[n(e(k),{class:"input-icon"}),M(a("textarea",{"onUpdate:modelValue":s[0]||(s[0]=_=>o.value=_),placeholder:"粘贴格式：uin=xxx; skey=xxx; qqmusic_key=xxx",rows:"3"},null,512),[[C,o.value]])])]),a("button",{type:"submit",class:"login-btn",disabled:c.value},[c.value?(t(),p("span",U,"登录中...")):(t(),p("span",G,"开始一起听")),n(e(V))],8,F)],32),a("button",{class:"quick-start-btn",onClick:m},[...s[4]||(s[4]=[a("span",null,"跳过登录，直接体验",-1)])]),s[5]||(s[5]=a("p",{class:"tips"},[a("span",{class:"tip-icon"},"*"),w(" Cookie仅用于获取播放链接，不会上传到服务器 ")],-1))])]))}}),W=S(H,[["__scopeId","data-v-a70fcdc9"]]);export{W as default};
