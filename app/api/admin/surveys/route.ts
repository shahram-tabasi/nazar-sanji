import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
async function guard(){return getServerSession(authOptions)}
export async function GET(){
 if(!await guard())return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 return NextResponse.json(await prisma.survey.findMany({orderBy:[{seriesKey:"asc"},{periodNumber:"desc"}],include:{_count:{select:{responses:true,shops:true}}}}));
}
export async function POST(req:Request){
 if(!await guard())return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const b=await req.json(); const source=b.cloneFromSlug?await prisma.survey.findUnique({where:{slug:b.cloneFromSlug},include:{shops:true,questions:true}}):null;
 if(b.cloneFromSlug&&!source)return NextResponse.json({error:"فرم مبنا یافت نشد"},{status:404});
 if(!b.slug||!b.title)return NextResponse.json({error:"شناسه و عنوان دوره الزامی است"},{status:400});
 const cleanedSlug=String(b.slug).trim().toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,""); const slug=cleanedSlug||("store-"+Date.now());
 try{
  const seriesKey=String(b.seriesKey||source?.seriesKey||slug).trim();
  const last=await prisma.survey.aggregate({where:{seriesKey},_max:{periodNumber:true}});
  const periodNumber=(last._max.periodNumber||0)+1;
  const survey=await prisma.survey.create({data:{
   slug,title:String(b.title).trim(),description:b.description?String(b.description):source?.description||null,
   shopGroup:source?.shopGroup||String(b.shopGroup||slug),seriesKey,periodLabel:String(b.periodLabel||("دوره "+periodNumber)),
   periodNumber,active:b.active!==false,requireFullName:source?.requireFullName??true,requirePersonnel:source?.requirePersonnel??true,
   requireDepartment:source?.requireDepartment??false,requireShop:source?.requireShop??true,
   shops:source?{create:source.shops.map(s=>({name:s.name,groupKey:source.shopGroup,active:s.active}))}:undefined,
   questions:source?{create:source.questions.map(q=>({text:q.text,type:q.type,sortOrder:q.sortOrder,active:q.active,required:q.required,chartType:q.chartType}))}:undefined
  },include:{_count:{select:{responses:true,shops:true}}}});
  return NextResponse.json(survey,{status:201});
 }catch{return NextResponse.json({error:"این شناسه قبلاً استفاده شده است یا اطلاعات دوره نامعتبر است"},{status:409})}
}
export async function PATCH(req:Request){
 if(!await guard())return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const b=await req.json();if(!b.slug)return NextResponse.json({error:"شناسه فرم الزامی است"},{status:400});
 try{return NextResponse.json(await prisma.survey.update({where:{slug:b.slug},data:{active:b.active===undefined?undefined:Boolean(b.active),title:b.title===undefined?undefined:String(b.title).trim(),periodLabel:b.periodLabel===undefined?undefined:String(b.periodLabel).trim()}}))}
 catch{return NextResponse.json({error:"ویرایش وضعیت فرم انجام نشد"},{status:400})}
}
export async function DELETE(req:Request){
 if(!await guard())return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const b=await req.json();if(!b.slug)return NextResponse.json({error:"شناسه فرم الزامی است"},{status:400});
 try{await prisma.survey.delete({where:{slug:b.slug}});return NextResponse.json({ok:true})}
 catch{return NextResponse.json({error:"حذف دوره انجام نشد"},{status:400})}
}
