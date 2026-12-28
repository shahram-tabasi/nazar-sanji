import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
export async function GET(req:Request){
  if(!await getServerSession(authOptions)) return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
  const slug=new URL(req.url).searchParams.get("slug")||"shirkuh";
  const survey=await prisma.survey.findUnique({where:{slug},include:{shops:true,questions:{where:{active:true},orderBy:{sortOrder:"asc"}},responses:{include:{shop:true,answers:true},orderBy:{submittedAt:"desc"}}}});
  if(!survey) return NextResponse.json({error:"نظرسنجی یافت نشد"},{status:404});
  const shops=survey.shops.filter(s=>s.groupKey===survey.shopGroup&&s.active);
  const responses=survey.responses.filter(r=>shops.some(s=>s.id===r.shopId));
  const byQuestion=survey.questions.map(q=>({id:q.id,text:q.text,type:q.type,chartType:q.chartType,required:q.required,values:(q.type==="YES_NO"?["بله","خیر"]:["عالی","خوب","متوسط","ضعیف"]).map(value=>({value,count:responses.reduce((n,r)=>n+(r.answers.some(a=>a.questionId===q.id&&a.value===value)?1:0),0)}))}));
  return NextResponse.json({survey:{id:survey.id,slug:survey.slug,title:survey.title,active:survey.active,periodLabel:survey.periodLabel,periodNumber:survey.periodNumber},total:responses.length,
    shops:shops.map(s=>({id:s.id,name:s.name,count:responses.filter(r=>r.shopId===s.id).length})),
    questions:byQuestion,
    responses:responses.slice(0,100).map(r=>({id:r.id,name:r.fullName,code:r.personnelCode,department:r.department,shop:r.shop.name,date:r.submittedAt,comment:r.comment,answers:r.answers.map(a=>({questionId:a.questionId,value:a.value}))}))});
}