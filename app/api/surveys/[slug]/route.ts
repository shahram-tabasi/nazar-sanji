import {NextResponse} from "next/server";
import {prisma} from "@/src/lib/prisma";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const survey=await prisma.survey.findUnique({where:{slug},include:{questions:{where:{active:true},orderBy:{sortOrder:"asc"}}}});
 if(!survey||!survey.active)return NextResponse.json({error:"نظرسنجی یافت نشد"},{status:404});
 const shops=await prisma.shop.findMany({where:{surveyId:survey.id,groupKey:survey.shopGroup,active:true},orderBy:{name:"asc"}});
 return NextResponse.json({id:survey.id,slug:survey.slug,title:survey.title,description:survey.description,shops,questions:survey.questions});
}
export async function POST(req:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params; const body=await req.json();
 if(!body.fullName||!body.personnelCode||!body.shopId)return NextResponse.json({error:"نام، کد پرسنلی و فروشگاه الزامی است"},{status:400});
 const survey=await prisma.survey.findUnique({where:{slug},include:{questions:{where:{active:true}}}});
 if(!survey||!survey.active)return NextResponse.json({error:"نظرسنجی فعال نیست"},{status:404});
 const shop=await prisma.shop.findFirst({where:{id:body.shopId,surveyId:survey.id,groupKey:survey.shopGroup,active:true}});
 if(!shop)return NextResponse.json({error:"شعبه معتبر نیست"},{status:400});
 const duplicate=await prisma.response.findFirst({where:{surveyId:survey.id,personnelCode:String(body.personnelCode)}});
 if(duplicate)return NextResponse.json({error:"برای این کد پرسنلی قبلاً پاسخ ثبت شده است"},{status:409});
 const answers=body.answers&&typeof body.answers==="object"?body.answers:{};
 const response=await prisma.response.create({data:{surveyId:survey.id,fullName:String(body.fullName).trim(),personnelCode:String(body.personnelCode).trim(),department:body.department?String(body.department).trim():null,shopId:shop.id,comment:body.comment?String(body.comment).trim():null,answers:{create:survey.questions.filter(q=>answers[q.id]!==undefined).map(q=>({questionId:q.id,value:String(answers[q.id])}))}}});
 return NextResponse.json({ok:true,id:response.id},{status:201});
}
