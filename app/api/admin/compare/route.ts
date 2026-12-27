import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
export async function GET(req:Request){
 if(!await getServerSession(authOptions))return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const key=new URL(req.url).searchParams.get("seriesKey")||"shirkuh";
 const surveys=await prisma.survey.findMany({where:{seriesKey:key},orderBy:{periodNumber:"asc"},include:{responses:true}});
 return NextResponse.json(surveys.map(s=>({slug:s.slug,title:s.title,periodLabel:s.periodLabel,periodNumber:s.periodNumber,active:s.active,total:s.responses.length,createdAt:s.createdAt})));
}