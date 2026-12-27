import {NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/auth";
import {prisma} from "@/src/lib/prisma";
import * as XLSX from "xlsx";

const headerStyle={font:{bold:true,color:"FFFFFF"},fill:{fgColor:{rgb:"087F5B"}},alignment:{horizontal:"center"}};
const titleStyle={font:{bold:true,color:"FFFFFF",sz:14},fill:{fgColor:{rgb:"07553F"}},alignment:{horizontal:"center"}};
const safeName=(name:string)=>name.replace(/[\\/?*\[\]:]/g," ").slice(0,28)||"سؤال";

export async function GET(req:Request){
 if(!await getServerSession(authOptions))return NextResponse.json({error:"احراز هویت لازم است"},{status:401});
 const slug=new URL(req.url).searchParams.get("slug")||"shirkuh";
 const survey=await prisma.survey.findUnique({where:{slug},include:{shops:true,questions:{where:{active:true},orderBy:{sortOrder:"asc"}},responses:{include:{shop:true,answers:{include:{question:true}}},orderBy:{submittedAt:"desc"}}}});
 if(!survey)return NextResponse.json({error:"یافت نشد"},{status:404});
 const branches=survey.shops.filter(s=>s.groupKey===survey.shopGroup&&s.active);
 const responses=survey.responses.filter(r=>branches.some(s=>s.id===r.shopId));
 const wb=XLSX.utils.book_new();
 const rows=responses.map(r=>{const row:Record<string,string>={تاریخ:r.submittedAt.toLocaleString("fa-IR"),نام:r.fullName,کد_پرسنلی:r.personnelCode,واحد:r.department||"",فروشگاه:r.shop.name};for(const q of survey.questions)row[q.text]=r.answers.find(a=>a.questionId===q.id)?.value||"";row["نظر و پیشنهاد"]=r.comment||"";return row});
 const summary:any[][]=[["گزارش نظرسنجی الکترو کویر"],["عنوان نظرسنجی",survey.title],["شناسه",survey.slug],["تعداد پاسخ",String(responses.length)],["تاریخ تهیه",new Date().toLocaleString("fa-IR")],[],["فروشگاه / شعبه","تعداد پاسخ","سهم از کل","نمودار"]];
 branches.forEach(s=>{const n=responses.filter(r=>r.shopId===s.id).length;summary.push([s.name,n,responses.length?Math.round(n/responses.length*100)+"%":"0%", "█".repeat(Math.min(n,30))])});
 const wsSummary=XLSX.utils.aoa_to_sheet(summary);wsSummary["A1"].s=titleStyle;wsSummary["A7"].s=headerStyle;["B7","C7","D7"].forEach(c=>wsSummary[c].s=headerStyle);wsSummary["!merges"]=[{s:{r:0,c:0},e:{r:0,c:3}}];wsSummary["!cols"]=[{wch:28},{wch:16},{wch:16},{wch:34}];XLSX.utils.book_append_sheet(wb,wsSummary,"خلاصه مدیریتی");
 const wsRows=XLSX.utils.json_to_sheet(rows);const range=XLSX.utils.decode_range(wsRows["!ref"]||"A1");for(let c=range.s.c;c<=range.e.c;c++)wsRows[XLSX.utils.encode_cell({r:0,c})].s=headerStyle;wsRows["!freeze"]={xSplit:0,ySplit:1};wsRows["!cols"]=Array.from({length:range.e.c+1},()=>({wch:20}));XLSX.utils.book_append_sheet(wb,wsRows,"پاسخ‌های خام");
 const branchRows=[["شعبه","تعداد پاسخ","سهم","نمایش میله‌ای"],...branches.map(s=>{const n=responses.filter(r=>r.shopId===s.id).length;return [s.name,n,responses.length?Math.round(n/responses.length*100)+"%":"0%","█".repeat(Math.min(n,40))]})];const wsBranch=XLSX.utils.aoa_to_sheet(branchRows);for(let c=0;c<4;c++)wsBranch[XLSX.utils.encode_cell({r:0,c})].s=headerStyle;wsBranch["!cols"]=[{wch:28},{wch:16},{wch:14},{wch:44}];XLSX.utils.book_append_sheet(wb,wsBranch,"تحلیل شعبه‌ها");
 for(const q of survey.questions){
   const counts=(q.type==="YES_NO"?["بله","خیر"]:["عالی","خوب","متوسط","ضعیف"]).map(value=>[value,responses.reduce((n,r)=>n+(r.answers.some(a=>a.questionId===q.id&&a.value===value)?1:0),0)]);
   const answerRows=responses.map(r=>[r.fullName,r.personnelCode,r.shop.name,r.answers.find(a=>a.questionId===q.id)?.value||"",r.comment||""]);
   const sheetRows=q.type==="TEXT"?[["پاسخ‌های تشریحی",q.text],["نام","کد پرسنلی","شعبه","پاسخ","نظر کلی"],...answerRows]:[["تحلیل سؤال",q.text],["گزینه","تعداد پاسخ","سهم","نمایش میله‌ای"],...counts.map(([v,n])=>[v,n,responses.length?Math.round(Number(n)/responses.length*100)+"%":"0%","█".repeat(Math.min(Number(n),40))])];
   const ws=XLSX.utils.aoa_to_sheet(sheetRows);const headerRow=q.type==="TEXT"?2:1;for(let c=0;c<(q.type==="TEXT"?5:4);c++){const cell=ws[XLSX.utils.encode_cell({r:headerRow,c})];if(cell)cell.s=headerStyle}ws["!cols"]=q.type==="TEXT"?[{wch:24},{wch:18},{wch:24},{wch:45},{wch:40}]:[{wch:24},{wch:16},{wch:14},{wch:44}];XLSX.utils.book_append_sheet(wb,ws,safeName((q.sortOrder+1)+"-"+q.text));
 }
 const out=XLSX.write(wb,{type:"buffer",bookType:"xlsx",cellStyles:true});
 return new Response(out,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":"attachment; filename="+slug+"-feedback.xlsx"}});\n}