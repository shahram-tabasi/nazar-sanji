import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
async function guard(){return getServerSession(authOptions)}
export async function GET(){if(!await guard())return NextResponse.json({error:"احراز هویت لازم است"},{status:401});return NextResponse.json(await prisma.survey.findMany({orderBy:{createdAt:"desc"},include:{_count:{select:{responses:true,shops:true}}}}))}
export async function POST(req:Request){if(!await guard())return NextResponse.json({error:"احراز هویت لازم است"},{status:401});const b=await req.json();if(!b.slug||!b.title)return NextResponse.json({error:"عنوان و شناسه نظرسنجی الزامی است"},{status:400});try{return NextResponse.json(await prisma.survey.create({data:{slug:String(b.slug).trim().toLowerCase().replace(/[^a-z0-9-]/g,"-"),title:String(b.title).trim(),description:b.description?String(b.description):null,shopGroup:b.shopGroup?String(b.shopGroup).trim():String(b.slug).trim()}}),{status:201})}catch{return NextResponse.json({error:"این شناسه قبلاً استفاده شده است"},{status:409})}}
