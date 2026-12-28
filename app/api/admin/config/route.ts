import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";

async function guard(){return getServerSession(authOptions)}
async function surveyFor(slug:string){return prisma.survey.findUnique({where:{slug}})}

export async function GET(req:Request){
  if(!await guard()) return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
  const slug=new URL(req.url).searchParams.get("slug")||"shirkuh";
  const survey=await surveyFor(slug);
  if(!survey) return NextResponse.json({error:"نظرسنجی یافت نشد"},{status:404});
  const [shops,questions]=await Promise.all([
    prisma.shop.findMany({where:{surveyId:survey.id,groupKey:survey.shopGroup,active:true},orderBy:{name:"asc"}}),
    prisma.question.findMany({where:{surveyId:survey.id,active:true},orderBy:{sortOrder:"asc"}})
  ]);
  return NextResponse.json({survey,shops,questions});
}

export async function POST(req:Request){
  if(!await guard()) return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
  const b=await req.json(); const survey=await surveyFor(b.slug||"shirkuh");
  if(!survey) return NextResponse.json({error:"نظرسنجی یافت نشد"},{status:404});
  if(b.kind==="requirements"){
    return NextResponse.json(await prisma.survey.update({where:{id:survey.id},data:{
      requireFullName:Boolean(b.requireFullName),requirePersonnel:Boolean(b.requirePersonnel),
      requireDepartment:Boolean(b.requireDepartment),requireShop:Boolean(b.requireShop)
    }}));
  }
  if(b.kind==="shop"){
    if(!String(b.name||"").trim()) return NextResponse.json({error:"نام شعبه الزامی است"},{status:400});
    return NextResponse.json(await prisma.shop.create({data:{name:String(b.name).trim(),surveyId:survey.id,groupKey:survey.shopGroup}}),{status:201});
  }
  if(b.kind==="question"){
    if(!String(b.text||"").trim()) return NextResponse.json({error:"متن پرسش الزامی است"},{status:400});
    return NextResponse.json(await prisma.question.create({data:{
      text:String(b.text).trim(),type:b.type==="YES_NO"?"YES_NO":b.type==="TEXT"?"TEXT":"SCALE",
      sortOrder:await prisma.question.count({where:{surveyId:survey.id}}),surveyId:survey.id,required:b.required!==false,
      chartType:b.chartType||(["RADAR","COLUMN","CYLINDER","HORIZONTAL","TREND"][await prisma.question.count({where:{surveyId:survey.id}})%5])
    }}),{status:201});
  }
  return NextResponse.json({error:"نوع نامعتبر است"},{status:400});
}

export async function PATCH(req:Request){
  if(!await guard()) return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
  const b=await req.json();
  const survey=await surveyFor(b.slug||"shirkuh");
  if(!survey) return NextResponse.json({error:"نظرسنجی یافت نشد"},{status:404});
  if(b.kind==="question-order"&&Array.isArray(b.items)){
    const requested=b.items.filter((item:any)=>item&&typeof item.id==="string");
    const allowed=await prisma.question.findMany({where:{surveyId:survey.id,id:{in:requested.map((item:any)=>item.id)}},select:{id:true}});
    const allowedIds=new Set(allowed.map(q=>q.id));
    const updates=requested.filter((item:any)=>allowedIds.has(item.id)&&Number.isFinite(Number(item.sortOrder)));
    await prisma.$transaction(updates.map((item:any)=>prisma.question.update({where:{id:item.id},data:{sortOrder:Number(item.sortOrder)}})));
    return NextResponse.json({ok:true,count:updates.length});
  }
  if(!b.id) return NextResponse.json({error:"شناسه الزامی است"},{status:400});
  try{
    if(b.kind==="shop") return NextResponse.json(await prisma.shop.update({where:{id:b.id},data:{name:String(b.name||"").trim(),active:b.active!==false}}));
    if(b.kind==="question") return NextResponse.json(await prisma.question.update({where:{id:b.id},data:{text:String(b.text||"").trim(),type:b.type==="YES_NO"?"YES_NO":b.type==="TEXT"?"TEXT":"SCALE",required:b.required!==false,active:b.active!==false,chartType:b.chartType||undefined}}));
    return NextResponse.json({error:"نوع نامعتبر است"},{status:400});
  }catch{return NextResponse.json({error:"ویرایش انجام نشد"},{status:400})}
}

export async function DELETE(req:Request){
  if(!await guard()) return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
  const b=await req.json(); if(!b.id||!["shop","question"].includes(b.kind)) return NextResponse.json({error:"اطلاعات حذف ناقص است"},{status:400});
  try{
    if(b.kind==="shop") await prisma.shop.delete({where:{id:b.id}});
    else await prisma.question.delete({where:{id:b.id}});
    return NextResponse.json({ok:true});
  }catch{
    if(b.kind==="shop") await prisma.shop.update({where:{id:b.id},data:{active:false}});
    else await prisma.question.update({where:{id:b.id},data:{active:false}});
    return NextResponse.json({ok:true,softDeleted:true});
  }
}