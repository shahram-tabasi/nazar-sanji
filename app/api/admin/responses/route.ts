import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
export async function DELETE(req:Request){
 if(!await getServerSession(authOptions))return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const b=await req.json();if(!b.id)return NextResponse.json({error:"شناسه پاسخ الزامی است"},{status:400});
 try{await prisma.response.delete({where:{id:b.id}});return NextResponse.json({ok:true})}
 catch{return NextResponse.json({error:"حذف پاسخ انجام نشد"},{status:400})}
}