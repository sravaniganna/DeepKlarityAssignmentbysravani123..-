import { useEffect, useState } from 'react'
import { api, setToken } from './api'

type User = { id: string; name: string; email: string }
export default function App(){
  const [user,setUser]=useState<User|null>(null)
  const [tab,setTab]=useState<'auth'|'dashboard'|'take'>('auth')
  const [contents,setContents]=useState<any[]>([])
  const [title,setTitle]=useState('')
  const [body,setBody]=useState('')
  const [num,setNum]=useState(5)
  const [quiz,setQuiz]=useState<any>(null)
  const [answers,setAnswers]=useState<number[]>([])
  const [result,setResult]=useState<any>(null)

  useEffect(()=>{ const saved=localStorage.getItem('auth'); if(saved){ const j=JSON.parse(saved); setUser(j.user); setToken(j.token); setTab('dashboard'); loadContents(); } }, [])

  const register=async(name:string,email:string,password:string)=>{ await api.post('/api/auth/register',{name,email,password}); alert('Registered. Login now.'); }
  const login=async(email:string,password:string)=>{ const r=await api.post('/api/auth/login',{email,password}); setUser(r.data.user); setToken(r.data.token); localStorage.setItem('auth', JSON.stringify(r.data)); setTab('dashboard'); loadContents(); }
  const logout=()=>{ setUser(null); setToken(null); localStorage.removeItem('auth'); setTab('auth') }

  const loadContents=async()=>{ const r=await api.get('/api/content'); setContents(r.data) }
  const createContent=async()=>{ if(!title||body.length<30) return alert('Need title and 30+ chars'); await api.post('/api/content',{title,body}); setTitle(''); setBody(''); loadContents(); }
  const uploadFile=async(file:File, title?:string)=>{ const fd=new FormData(); fd.append('file', file); if(title) fd.append('title', title); await api.post('/api/content/upload', fd, { headers:{'Content-Type':'multipart/form-data'} }); loadContents(); }
  const genQuiz=async(id:string)=>{ const r=await api.post('/api/quizzes',{contentId:id, numQuestions:num}); setQuiz(r.data); setAnswers(new Array(r.data.questions.length).fill(-1)); setResult(null); setTab('take') }
  const submit=async()=>{ const r=await api.post(`/api/quizzes/${quiz._id}/submit`, { answers }); setResult(r.data) }
  const exportPdf=()=>{ window.open(`${api.defaults.baseURL}/api/quizzes/${quiz._id}/export`, '_blank') }

  if(tab==='auth') return <Auth onRegister={register} onLogin={login} />

  return (
    <div className='min-h-screen p-6'>
      <div className='max-w-6xl mx-auto space-y-6'>
        <header className='flex items-center justify-between'>
          <div className='text-2xl font-bold'>AI Wiki Quiz PRO</div>
          <div className='flex gap-2 items-center'>
            <span className='opacity-75'>{user?.name}</span>
            <button onClick={logout} className='px-3 py-1 rounded-xl bg-red-600 hover:bg-red-700'>Logout</button>
          </div>
        </header>

        <div className='grid md:grid-cols-3 gap-4'>
          <div className='md:col-span-2 rounded-2xl p-4 bg-[var(--card)]'>
            <h2 className='text-xl font-semibold mb-2'>Create Content</h2>
            <input value={title} onChange={e=>setTitle(e.target.value)} placeholder='Title' className='w-full px-3 py-2 rounded-lg text-black mb-2' />
            <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder='Paste article / wiki text here...' rows={8} className='w-full px-3 py-2 rounded-lg text-black' />
            <div className='flex gap-2 mt-2'>
              <button onClick={createContent} className='px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700'>Save</button>
              <label className='px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 cursor-pointer'>Upload PDF/Text
                <input type='file' className='hidden' onChange={e=>{ if(e.target.files?.[0]) uploadFile(e.target.files[0], title) }} />
              </label>
            </div>
          </div>
          <div className='rounded-2xl p-4 bg-[var(--card)]'>
            <h2 className='text-xl font-semibold mb-3'>Your Contents</h2>
            <div className='space-y-2 max-h-80 overflow-auto'>
              {contents.map((c:any)=>(
                <div key={c._id} className='flex items-center justify-between bg-black/20 rounded-xl px-3 py-2'>
                  <div className='truncate'>{c.title}</div>
                  <div className='flex items-center gap-2'>
                    <input type='number' min={1} max={20} value={num} onChange={e=>setNum(Number(e.target.value))} className='w-16 px-2 py-1 rounded text-black' />
                    <button onClick={()=>genQuiz(c._id)} className='px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700'>Generate</button>
                  </div>
                </div>
              ))}
              {contents.length===0 && <div className='opacity-70'>No content yet.</div>}
            </div>
          </div>
        </div>

        {tab==='take' && quiz && (
          <section className='rounded-2xl p-4 bg-[var(--card)]'>
            <div className='flex items-center justify-between mb-3'>
              <h2 className='text-xl font-semibold'>Take Quiz</h2>
              <button onClick={exportPdf} className='px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-700'>Export PDF</button>
            </div>
            <div className='space-y-4'>
              {quiz.questions.map((q:any, idx:number)=>(
                <div key={idx} className='rounded-xl p-3 bg-black/20'>
                  <div className='font-medium mb-2'>{idx+1}. {q.question}</div>
                  <div className='grid gap-2'>
                    {q.options.map((opt:string, oi:number)=>(
                      <label key={oi} className='flex items-center gap-2'>
                        <input type='radio' name={`q-${idx}`} checked={answers[idx]===oi} onChange={()=>setAnswers(a=>{const b=[...a]; b[idx]=oi; return b})} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={submit} className='w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 mt-3'>Submit Answers</button>
            {result && <div className='mt-4 text-lg font-medium'>Score: {result.score} / {result.total}</div>}
          </section>
        )}
      </div>
    </div>
  )
}

function Auth({ onRegister, onLogin }:{ onRegister:(n:string,e:string,p:string)=>any; onLogin:(e:string,p:string)=>any }){
  const [tab,setTab]=useState<'login'|'register'>('login'); const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  return (
    <div className='min-h-screen grid place-items-center p-6'>
      <div className='w-full max-w-md bg-[var(--card)] rounded-2xl p-6 space-y-4'>
        <div className='text-center text-2xl font-bold'>AI Wiki Quiz PRO</div>
        <div className='flex gap-2 bg-black/20 p-1 rounded-xl'>
          <button className={'flex-1 px-3 py-2 rounded-lg '+(tab==='login'?'bg-black/30':'')} onClick={()=>setTab('login')}>Login</button>
          <button className={'flex-1 px-3 py-2 rounded-lg '+(tab==='register'?'bg-black/30':'')} onClick={()=>setTab('register')}>Register</button>
        </div>
        {tab==='register' ? (
          <div className='space-y-2'>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder='Name' className='w-full px-3 py-2 rounded-lg text-black'/>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder='Email' className='w-full px-3 py-2 rounded-lg text-black'/>
            <input value={password} onChange={e=>setPassword(e.target.value)} placeholder='Password' type='password' className='w-full px-3 py-2 rounded-lg text-black'/>
            <button onClick={()=>onRegister(name,email,password)} className='w-full px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700'>Create account</button>
          </div>
        ) : (
          <div className='space-y-2'>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder='Email' className='w-full px-3 py-2 rounded-lg text-black'/>
            <input value={password} onChange={e=>setPassword(e.target.value)} placeholder='Password' type='password' className='w-full px-3 py-2 rounded-lg text-black'/>
            <button onClick={()=>onLogin(email,password)} className='w-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700'>Login</button>
          </div>
        )}
      </div>
    </div>
  )
}
