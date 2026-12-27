import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
export async function GET(){const s=await getServerSession(authOptions);if(!s)return NextResponse.json({error:"احراز هویت لازم است"},{status:401});const surveys=await prisma.survey.findMany({orderBy:{createdAt:"desc"},include:{_count:{select:{responses:true,shops:true}}});return NextResponse.json(surveys)}
export async function POST(req:Request){const s=await getServerSession(authOptions);if(!s)return NextResponse.json({error:"احراز هویت لازم است"},{status:401});const body=await req.json();if(!body.slug||!body.title||!body.shopGroup)return NextResponse.json({error:"شناسه، عنوان و فروشگاه الزامی است"},{status:400});const survey=await prisma.survey.create({data:{slug:String(body.slug).trim().toLowerCase().replace(/[^a-z0-9-]/g,"-"),title:String(body.title).trim(),description:body.description?String(body.description).trim():null,shopGroup:String(body.shopGroup).trim()}});return NextResponse.json(survey,{status:201})}
