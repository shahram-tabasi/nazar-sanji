import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
import * as XLSX from "xlsx";
export async function GET(req:Request){
 const session=await getServerSession(authOptions);if(!session)return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const slug=new URL(req.url).searchParams.get("slug")||"shirkuh";
 const survey=await prisma.survey.findUnique({where:{slug},include:{shops:true,responses:{include:{shop:true,answers:{include:{question:true}}},orderBy:{submittedAt:"desc"}}}});
 if(!survey)return NextResponse.json({error:"یافت نشد"},{status:404});
 const branches=survey.shops.filter(s=>s.groupKey===survey.shopGroup);const rows=survey.responses.filter(r=>branches.some(s=>s.id===r.shopId)).map(r=>{const row:Record<string,string>={تاریخ:r.submittedAt.toLocaleString("fa-IR"),نام:r.fullName,کد_پرسنلی:r.personnelCode,واحد:r.department||"",فروشگاه:r.shop.name};for(const a of r.answers)row[a.question.text]=a.value;row["نظر و پیشنهاد"]=r.comment||"";return row});
 const wb=XLSX.utils.book_new();const ws=XLSX.utils.json_to_sheet(rows);XLSX.utils.book_append_sheet(wb,ws,"پاسخ‌ها");const out=XLSX.write(wb,{type:"buffer",bookType:"xlsx"});
 return new Response(out,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":'attachment; filename="nazar-sanji.xlsx"'}});
}
