import { NextRequest } from 'next/server';

const allowed = new Set([
  'POST auth/v1/token','POST auth/v1/signup','POST auth/v1/logout',
  'GET auth/v1/user','GET auth/v1/health','POST rest/v1/feedback',
  ...['user_follows','user_wishlist'].flatMap(table =>
    ['GET','POST','PATCH','DELETE'].map(method => method+' rest/v1/'+table))
]);

async function forward(req: NextRequest) {
  const path = req.nextUrl.pathname.slice('/api/account/'.length);
  if (!allowed.has(req.method+' '+path)) return new Response(null,{status:404});
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const headers = new Headers({'Cache-Control':'private, no-store'});
  if (!base || !key) return Response.json({message:'账号服务未配置'},{status:503,headers});
  const upstream = new Headers({apikey:key});
  for (const name of ['authorization','content-type','accept','prefer','range','x-supabase-api-version']) {
    const value = req.headers.get(name);
    if (value) upstream.set(name,value);
  }
  try {
    const res = await fetch(new URL('/'+path+req.nextUrl.search,base),{
      headers:upstream, method:req.method, cache:'no-store',redirect:'error',
      body:req.method==='GET'?undefined:await req.arrayBuffer(),signal:AbortSignal.timeout(12000)
    });
    for (const name of ['content-type','content-range','retry-after']) {
      const value=res.headers.get(name);
      if(value) headers.set(name,value);
    }
    return new Response(res.body,{status:res.status,headers});
  } catch {
    return Response.json({message:'账号服务暂时无法连接，请稍后重试'},{status:503,headers});
  }
}
export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
