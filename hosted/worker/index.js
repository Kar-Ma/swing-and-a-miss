const reply=(status,saved=false)=>Response.json({saved},{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname==='/'||url.pathname==='/index.html'){
   return new Response(request.method==='HEAD'?null:page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}})
  }
  if(url.pathname!=='/api/feedback')return reply(404)
  if(request.method!=='POST')return reply(405)
  if(request.headers.get('origin')!==url.origin)return reply(403)
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json')return reply(415)
  if(Number(request.headers.get('content-length'))>8192)return reply(413)
  let data
  try{data=await request.json()}catch{return reply(400)}
  const {id,again,comment}=data||{}
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||!['Yes','No','Maybe',''].includes(again)||
   typeof comment!=='string'||comment.length>1200||(!again&&!comment.trim()))return reply(400)
  try{
   await env.DB.prepare('INSERT INTO feedback (submission_id,play_again,comment) VALUES (?,?,?) ON CONFLICT(submission_id) DO NOTHING')
    .bind(id,again||null,comment.trim()||null).run()
   return reply(200,true)
  }catch{return reply(503)}
 }
}
