import React, { useEffect, useMemo, useState } from "react";
import {
  Home, Target, Users, Rocket, MessageCircle, Menu, Bell, Trophy, Zap,
  CheckCircle2, Circle, Plus, Search, Heart, MessageSquare, Send, BookOpen,
  CalendarDays, Sparkles, X, ChevronLeft, ChevronRight, Lock, Image, ListChecks,
  Award, HelpCircle, Compass, Trash2, LogOut, UserRound, Settings
} from "lucide-react";
import { supabase, cloudEnabled } from "./supabase";

const STORE = "masari_react_v1";
const categories = ["تطوير الذات","التعلم والمهارات","المسار المهني","الصحة واللياقة","الجانب المالي","العلاقات والحياة الاجتماعية","الجانب الروحي","أخرى"];
const seed = {
  xp: 0, taskDone: false, goals: [], posts: [
    {id:1, author:"فريق مساري", role:"قائد المجتمع", text:"كل إنجاز كبير بدأ بخطوة صغيرة. شاركونا إنجازاتكم لهذا الأسبوع، مهما كانت بسيطة. فخورون برحلتكم! 💜", type:"إنجازات", likes:12, comments:[], createdAt:Date.now()-7200000}
  ], liked:[], joined:[], messages:[]
};
const readStore = () => { try { return {...seed, ...JSON.parse(localStorage.getItem(STORE)||"{}")}; } catch { return seed; } };
const saveStore = s => localStorage.setItem(STORE, JSON.stringify(s));
const camps = [
  {id:1,title:"رحلة اكتشاف الذات",desc:"خطوات عملية لفهم نقاط قوتك وبناء عادات يومية.",type:"مجاني",icon:"🧭"},
  {id:2,title:"معسكر المهارات الرقمية",desc:"طوّر مهاراتك الرقمية واستعد لفرص المستقبل.",type:"مدفوع",icon:"💻"},
  {id:3,title:"تحدي الإنتاجية والتركيز",desc:"نظّم وقتك وتعلّم كيف تنجز أولوياتك بوعي.",type:"مجاني",icon:"⏳"},
  {id:4,title:"المسار المهني الاحترافي",desc:"اكتشف المسارات المهنية وابنِ خطتك القادمة.",type:"مدفوع",icon:"🚀"}
];

function Modal({title,onClose,children}) {
  return <div className="backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modalHead"><h3>{title}</h3><button className="iconBtn pale" onClick={onClose}><X size={18}/></button></div>{children}</div></div>;
}
function App(){
  const [data,setData] = useState(readStore);
  const [page,setPage] = useState("home");
  const [modal,setModal] = useState("");
  const [goal,setGoal] = useState({title:"",category:categories[0],period:"السنة"});
  const [year,setYear] = useState(2027);
  const [goalPeriod,setGoalPeriod] = useState("السنة");
  const [feedFilter,setFeedFilter] = useState("الكل");
  const [campFilter,setCampFilter] = useState("الكل");
  const [postText,setPostText] = useState("");
  const [search,setSearch] = useState("");
  const [comment,setComment] = useState({});
  const [chatText,setChatText] = useState("");
  const [toast,setToast] = useState("");
  const [user,setUser] = useState(null);
  const [auth,setAuth] = useState({email:"",password:""});
  const [authBusy,setAuthBusy] = useState(false);
  const [activeCamp,setActiveCamp] = useState(null);

  useEffect(()=>saveStore(data),[data]);
  useEffect(()=>{
    if(!supabase) return;
    supabase.auth.getSession().then(({data:{session}})=>setUser(session?.user||null));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user||null));
    return ()=>subscription.unsubscribe();
  },[]);
  const notify = msg => { setToast(msg); window.clearTimeout(notify.timer); notify.timer=window.setTimeout(()=>setToast(""),2400); };
  const update = fn => setData(old=>{const next=fn({...old});return next;});
  const go = id => {setPage(id);window.scrollTo({top:0,behavior:"smooth"});};
  const doneGoals = data.goals.filter(g=>g.year===year&&g.done).length;
  const yearGoals = data.goals.filter(g=>g.year===year);
  const visibleGoals = yearGoals.filter(g=>goalPeriod==="ملاحظاتي"?false:g.period===goalPeriod);
  const visiblePosts = data.posts.filter(p=>(feedFilter==="الكل"||p.type===feedFilter)&&(p.text+" "+p.author).toLowerCase().includes(search.toLowerCase()));
  const visibleCamps = camps.filter(c=>campFilter==="الكل"||(campFilter==="مجاني"&&c.type==="مجاني")||(campFilter==="مدفوع"&&c.type==="مدفوع")||(campFilter==="المشترك بها"&&data.joined.includes(c.id))||(campFilter==="غير المشترك بها"&&!data.joined.includes(c.id)));

  async function submitAuth(e){
    e.preventDefault(); if(!supabase){notify("أضف مفاتيح Supabase لتفعيل الحسابات الحقيقية");return;}
    setAuthBusy(true);
    const {email,password}=auth;
    const {error}=modal==="signup" ? await supabase.auth.signUp({email,password}) : await supabase.auth.signInWithPassword({email,password});
    setAuthBusy(false); if(error)notify(error.message);else{setModal("");notify("تم إرسال طلب المصادقة بنجاح");}
  }
  async function logout(){if(supabase)await supabase.auth.signOut();setUser(null);notify("تم تسجيل الخروج");}
  function addGoal(e){e.preventDefault();if(!goal.title.trim())return;update(d=>({...d,goals:[...d.goals,{...goal,id:crypto.randomUUID(),year,done:false}]}));setGoal({title:"",category:categories[0],period:"السنة"});setModal("");notify("تمت إضافة الهدف");}
  function toggleGoal(id){update(d=>({...d,goals:d.goals.map(g=>g.id===id?{...g,done:!g.done}:g)}));}
  function addPost(){if(!postText.trim()){notify("اكتب شيئاً قبل النشر");return;}update(d=>({...d,posts:[{id:crypto.randomUUID(),author:user?.email?.split("@")[0]||"Mohamed",role:"عضو",text:postText.trim(),type:/\?|سؤال/.test(postText)?"أسئلة":/أنجزت|🏆/.test(postText)?"إنجازات":"مهام",likes:0,comments:[],createdAt:Date.now()},...d.posts]}));setPostText("");notify("تم نشر مشاركتك");}
  function like(id){update(d=>{const liked=d.liked.includes(id);return {...d,liked:liked?d.liked.filter(x=>x!==id):[...d.liked,id],posts:d.posts.map(p=>p.id===id?{...p,likes:Math.max(0,p.likes+(liked?-1:1))}:p)}});}
  function addComment(id){if(!comment[id]?.trim())return;update(d=>({...d,posts:d.posts.map(p=>p.id===id?{...p,comments:[...p.comments,comment[id]]}:p)}));setComment(c=>({...c,[id]:""}));}
  function sendChat(e){e.preventDefault();if(!chatText.trim())return;update(d=>({...d,messages:[...d.messages,chatText.trim()]}));setChatText("");}
  function joinCamp(c){if(c.type==="مدفوع"){notify("الاشتراك المدفوع تجريبي ولا تتم أي عملية دفع");return;}update(d=>({...d,joined:d.joined.includes(c.id)?d.joined:[...d.joined,c.id]}));setModal("");notify("تم الانضمام إلى الكامب");}

  const nav=[["home","الرئيسية",Home],["goals","أهدافي",Target],["community","المجتمع",Users],["camps","الكامبات",Rocket],["chat","الدردشة",MessageCircle]];
  const title={home:"مساري",goals:"أهدافي",community:"مجتمع مساري",camps:"الكامبات",chat:"مساحات التواصل"}[page];
  const Header=()=> <header className="topbar"><button className="iconBtn" onClick={()=>notify("القائمة الجانبية قريباً")}><Menu/></button><div className="brand">{title}</div><div className="headerRight"><button className="iconBtn" onClick={()=>notify("لا توجد إشعارات جديدة")}><Bell/></button><button className="avatar" onClick={()=>setModal("account")}>{(user?.email?.[0]||"M").toUpperCase()}<i>1</i></button></div></header>;
  const PageBanner=({heading,sub,icon})=><div className="pageBanner"><div><h1>{heading}</h1><p>{sub}</p></div><span>{icon}</span></div>;
  const Section=({title,action,children})=><section className="section"><div className="sectionHead"><h3>{title}</h3>{action}</div>{children}</section>;
  const Stat=({icon,label,value})=><div className="stat"><span className="statIcon">{icon}</span><div><b>{value}</b><small>{label}</small></div></div>;
  const Empty=({icon,title,desc,action})=><div className="card empty"><div>{icon}</div><b>{title}</b><p>{desc}</p>{action}</div>;

  return <div className="app"><Header/><main>
    {page==="home"&&<><div className="welcome"><div><h1>أهلاً يا {user?.email?.split("@")[0]||"Mohamed"} 👋</h1><p>كل خطوة صغيرة تقرّبك من النسخة الأفضل منك.</p></div><span className="sun">☀️</span></div>
      <div className="stats"><Stat icon={<Zap/>} label="نقاطك XP" value={data.xp}/><Stat icon={<Rocket/>} label="كامبات نشطة" value={data.joined.length}/></div>
      <div className="hero"><div><small>ابدأ الآن.. لا تؤجل رحلتك</small><h2>آخر 60 يوم في السنة</h2><p>حوّل نواياك إلى خطوات وإنجازات حقيقية.</p><button className="goldBtn" onClick={()=>go("camps")}>انضم دلوقتي ←</button></div><span className="robot">🤖</span></div>
      <Section title="اكتشف مسارك"><div className="shortcuts">{[[Rocket,"الكامبات","camps"],[Target,"أهدافي","goals"],[ListChecks,"مهامي اليومية","home"],[Award,"التحديات","home"],[Trophy,"إنجازاتي","home"],[Users,"المجتمع","community"],[BookOpen,"مكتبتي","home"]].map(([I,t,p])=><button key={t} onClick={()=>p==="home"?notify("سيتم توفير هذا القسم قريباً"):go(p)}><span><I/></span>{t}</button>)}</div></Section>
      <Section title="مهام اليوم" action={<small>{new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"long"}).format(new Date())}</small>}>
        <div className="card"><div className="rowBetween"><b>إنجازاتك تبدأ بمهمة ✨</b><span className="badge">{data.taskDone?"1/1":"0/1"}</span></div><div className="progress"><i style={{width:data.taskDone?"100%":"0%"}}/></div><label className="taskRow"><input type="checkbox" checked={data.taskDone} onChange={e=>update(d=>({...d,taskDone:e.target.checked,xp:Math.max(0,d.xp+(e.target.checked?10:-10))}))}/><span><b>استكمل بياناتك</b><small>مهمة بسيطة تكسبك +10 XP</small></span></label></div>
      </Section>
      <Section title="تحدياتي"><Empty icon="🏅" title="كل إنجاز يبدأ بتحدٍ" desc="لا توجد تحديات نشطة الآن. استعد لخوض تجربتك القادمة." action={<button className="primary" onClick={()=>notify("التحديات قريباً")}>استكشف التحديات</button>}/></Section>
      <Section title="كامباتي"><Empty icon="🚀" title="رحلتك القادمة في انتظارك" desc="لم تنضم لأي كامب بعد." action={<button className="outline" onClick={()=>go("camps")}>اكتشف الكامبات</button>}/></Section>
      <div className="quote">«لا تحتاج أن ترى الدرج كله، فقط اصعد أول درجة.»<b>— مساري</b></div>
    </>}

    {page==="goals"&&<><PageBanner heading="أهدافي 🎯" sub="من التخطيط إلى الأثر.. اكتب وجهتك وابدأ الطريق." icon="🧭"/>
      <div className="goalStats">{[["إجمالي الأهداف",yearGoals.length],["مكتمل",doneGoals],["أهداف نشطة",yearGoals.length-doneGoals],["نسبة الإنجاز",yearGoals.length?Math.round(doneGoals/yearGoals.length*100)+"%":"0%"]].map(([a,b])=><div className="goalStat" key={a}><small>{a}</small><b>{b}</b></div>)}</div>
      <div className="tabs">{["السنة","الشهر","الأسبوع","ملاحظاتي"].map(x=><button className={goalPeriod===x?"active":""} onClick={()=>setGoalPeriod(x)} key={x}>{x==="السنة"?"أهداف السنة":x==="الشهر"?"أهداف الشهر":x==="الأسبوع"?"أهداف الأسبوع":x}</button>)}</div>
      <div className="yearRow"><div className="yearControl"><button onClick={()=>setYear(y=>y-1)}><ChevronRight/></button><b>{year}</b><button onClick={()=>setYear(y=>y+1)}><ChevronLeft/></button></div><button className="primary" onClick={()=>setModal("goal")}>+ إضافة هدف سنوي</button></div>
      <div className="card"><div className="rowBetween"><h3>تصنيفات أهدافي</h3><span className="badge">{yearGoals.length} هدف</span></div>{categories.map((c,i)=><div className="category" key={c}><span><i style={{background:`hsl(${i*43+20} 48% 58%)`}}/>{c}</span><b>{yearGoals.filter(g=>g.category===c).length}</b></div>)}<div className="category total"><span>الإجمالي السنوي</span><b>{yearGoals.length}</b></div></div>
      {goalPeriod==="ملاحظاتي"?<Empty icon="🗒️" title="مساحة ملاحظاتك" desc="أضف أهدافاً لتبدأ تدوين رحلتك.":visibleGoals.length?visibleGoals.map(g=><div className="card goalItem" key={g.id}><input type="checkbox" checked={g.done} onChange={()=>toggleGoal(g.id)}/><div><b className={g.done?"done":""}>{g.title}</b><small>{g.category} · {g.period}</small></div><button className="iconBtn pale" onClick={()=>update(d=>({...d,goals:d.goals.filter(x=>x.id!==g.id)}))}><Trash2 size={16}/></button></div>):<Empty icon="🎯" title="ابدأ بهدفك الأول" desc="لا توجد أهداف في هذه الفترة بعد."/>}
      <div className="card journey"><b>رسالة لرحلتك 🌱</b><p>كل قمة عظيمة تبدأ بخطوة. لا تقارن بدايتك بمنتصف طريق شخص آخر؛ استمر في التقدم بطريقتك.</p><div className="mountain">🚩</div></div>
    </>}

    {page==="community"&&<><PageBanner heading="مجتمع مساري 👥" sub="مساحة للمشاركة والتشجيع والنمو معاً." icon="💜"/><div className="communityStats"><div><b>11,196</b><small>عضو بالمجتمع</small></div><div><b>💬</b><small>الدردشة العامة</small></div><div><b>{data.posts.length}</b><small>منشورات</small></div></div>
      <div className="card composer"><b>شارك رحلتك اليوم ✨</b><textarea value={postText} onChange={e=>setPostText(e.target.value)} placeholder="شاركنا رحلتك اليوم... ماذا أنجزت؟"/><div className="rowBetween composerFoot"><div className="composerTools"><button onClick={()=>setPostText(t=>t+"🏆 أنجزت اليوم: ")}><Trophy/></button><button onClick={()=>setPostText(t=>t+"📋 خطتي: ")}><ListChecks/></button><button onClick={()=>setPostText(t=>t+"❓ سؤال: ")}><HelpCircle/></button></div><button className="primary" onClick={addPost}>نشر</button></div><small className="muted">💜 كن داعماً ولطيفاً مع جميع الأعضاء.</small></div>
      <div className="tabs">{["الكل","إنجازات","مهام","أسئلة"].map(x=><button className={feedFilter===x?"active":""} onClick={()=>setFeedFilter(x)} key={x}>{x}</button>)}</div><div className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث في المنشورات..."/></div>
      {visiblePosts.map(p=><article className="card post" key={p.id}><div className="postHead"><span className="postAvatar">{p.author[0]}</span><div><b>{p.author} {p.role==="قائد المجتمع"?"⭐":""}</b><small>{p.role} · {new Date(p.createdAt).toLocaleDateString("ar-EG")}</small></div><span className="badge">{p.type}</span></div><p>{p.text}</p><div className="postActions"><button className={data.liked.includes(p.id)?"liked":""} onClick={()=>like(p.id)}><Heart size={16}/>{p.likes}</button><span><MessageSquare size={16}/>{p.comments.length} تعليق</span></div><div className="commentForm"><input value={comment[p.id]||""} onChange={e=>setComment(c=>({...c,[p.id]:e.target.value}))} placeholder="اكتب تعليقاً..."/><button onClick={()=>addComment(p.id)}><Send size={16}/></button></div>{p.comments.map((c,i)=><small className="comment" key={i}>💬 {c}</small>)}</article>)}
    </>}

    {page==="camps"&&<><PageBanner heading="الكامبات 🚀" sub="تعلّم، طبّق، وشارك رحلتك في تجارب ملهمة." icon="🎓"/><div className="tabs">{["الكل","مجاني","مدفوع","المشترك بها","غير المشترك بها"].map(x=><button className={campFilter===x?"active":""} onClick={()=>setCampFilter(x)} key={x}>{x}</button>)}</div>{visibleCamps.map(c=><div className="card camp" key={c.id}><div className="campArt">{c.icon}</div><div className="campInfo"><span className="badge">{data.joined.includes(c.id)?"مشترك بها":c.type}</span><b>{c.title}</b><p>{c.desc}</p><button className={data.joined.includes(c.id)?"outline":"primary"} onClick={()=>{setActiveCamp(c);setModal("camp")}}>{data.joined.includes(c.id)?"عرض التفاصيل":"افتح العضوية"}</button></div></div>)}</>}

    {page==="chat"&&<><PageBanner heading="مساحات التواصل 💬" sub="تواصل مع أشخاص يشاركونك الشغف والطموح." icon="🗨️"/><button className="card room" onClick={()=>document.getElementById("public-chat")?.scrollIntoView({behavior:"smooth"})}><span className="roomIcon">💬</span><span><b>الدردشة العامة</b><small className="online">● متاحة الآن · 128 متصل</small></span><ChevronLeft/></button><div className="card locked"><div className="room"><span className="roomIcon">🔒</span><span><b>دردشة المشتركين</b><small>مساحة حصرية للأعضاء المشتركين</small></span><span className="badge">للمشتركين فقط</span></div><div className="rowBetween"><small>اشترك لفتح مساحة التواصل الخاصة.</small><button className="goldBtn" onClick={()=>notify("الاشتراكات والمدفوعات غير مفعلة في النموذج")}>اشترك الآن</button></div></div><Section title="أدوات سريعة">{["قواعد الدردشة","الإعلانات","الدعم والمساعدة"].map((x,i)=><button className="toolRow" key={x} onClick={()=>notify(["احترم الجميع ولا تشارك بياناتك الشخصية.","تابع هنا أخبار وتحديثات المجتمع.","تواصل مع فريق الدعم عند الحاجة."][i])}>{["📜","📢","🛟"][i]} {x}<ChevronLeft/></button>)}</Section><div className="card chatPanel" id="public-chat"><div className="rowBetween"><b>الدردشة العامة</b><span className="online">● متاحة</span></div><div className="messages"><div className="message"><b>سارة</b><br/>أهلاً بالجميع! شاركونا أهدافكم لهذا الأسبوع 🌱</div><div className="message"><b>عمر</b><br/>بدأت أتعلم مهارة جديدة اليوم 💪</div>{data.messages.map((m,i)=><div className="message mine" key={i}><b>أنت</b><br/>{m}</div>)}</div><form className="sendForm" onSubmit={sendChat}><input value={chatText} onChange={e=>setChatText(e.target.value)} placeholder="اكتب رسالتك..."/><button className="primary"><Send size={16}/></button></form><small className="muted">المحادثة تجريبية ومحفوظة على هذا الجهاز.</small></div></>}
  </main>
  <nav className="bottomNav">{nav.map(([id,label,Icon])=><button className={`${page===id?"selected":""} ${id==="community"?"communityNav":""}`} key={id} onClick={()=>go(id)}><span><Icon size={id==="community"?25:20}/></span><small>{label}</small></button>)}</nav>

  {modal==="goal"&&<Modal title="إضافة هدف جديد 🎯" onClose={()=>setModal("")}><form onSubmit={addGoal}><label className="field">عنوان الهدف<input required maxLength={90} value={goal.title} onChange={e=>setGoal(g=>({...g,title:e.target.value}))} placeholder="مثلاً: تعلم أساسيات البرمجة"/></label><label className="field">التصنيف<select value={goal.category} onChange={e=>setGoal(g=>({...g,category:e.target.value}))}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className="field">الفترة<select value={goal.period} onChange={e=>setGoal(g=>({...g,period:e.target.value}))}>{["السنة","الشهر","الأسبوع"].map(c=><option key={c}>{c}</option>)}</select></label><button className="primary full">حفظ الهدف</button></form></Modal>}
  {modal==="camp"&&activeCamp&&<Modal title={activeCamp.title} onClose={()=>setModal("")}><p className="muted">{activeCamp.desc} هذه تجربة توضيحية، ويمكنك حفظ الانضمام محلياً.</p><span className="badge">{activeCamp.type}</span><button className="primary full topGap" onClick={()=>joinCamp(activeCamp)}>{data.joined.includes(activeCamp.id)?"أنت مشترك بالفعل":"تأكيد الانضمام التجريبي"}</button></Modal>}
  {modal==="account"&&<Modal title="حسابك" onClose={()=>setModal("")}>{user?<><p className="muted">{user.email}</p><button className="primary full" onClick={logout}><LogOut size={16}/> تسجيل الخروج</button></>:<><p className="muted">يمكنك استخدام التطبيق محلياً دون حساب. فعّل Supabase لتسجيل الدخول الحقيقي.</p><button className="primary full" onClick={()=>setModal("login")}>تسجيل الدخول</button><button className="outline full topGap" onClick={()=>setModal("signup")}>إنشاء حساب</button></>}</Modal>}
  {(modal==="login"||modal==="signup")&&<Modal title={modal==="login"?"تسجيل الدخول":"إنشاء حساب"} onClose={()=>setModal("")}><form onSubmit={submitAuth}><label className="field">البريد الإلكتروني<input type="email" required value={auth.email} onChange={e=>setAuth(a=>({...a,email:e.target.value}))}/></label><label className="field">كلمة المرور<input type="password" minLength={6} required value={auth.password} onChange={e=>setAuth(a=>({...a,password:e.target.value}))}/></label><button className="primary full" disabled={authBusy}>{authBusy?"جارٍ التنفيذ...":modal==="login"?"دخول":"إنشاء الحساب"}</button></form><small className="muted">يتطلب إعداد مشروع Supabase وإضافة مفاتيحه في ملف البيئة.</small></Modal>}
  {toast&&<div className="toast">{toast}</div>}
  </div>;
}
export default App;