import {PrismaClient,QuestionType} from "@prisma/client";
const db=new PrismaClient();
async function main(){
 const survey=await db.survey.upsert({where:{slug:"shirkuh"},update:{shopGroup:"shirkuh"},create:{slug:"shirkuh",title:"نظرسنجی فروشگاه شیرکوه",description:"ارزیابی تجربه خرید کارکنان الکتروکویـر",shopGroup:"shirkuh"}});
 const names=["شیرکوه - شعبه مرکزی","شیرکوه - شعبه شماره ۲"];
 for(const name of names) await db.shop.upsert({where:{surveyId_name:{surveyId:survey.id,name}},update:{active:true,groupKey:"shirkuh"},create:{name,surveyId:survey.id,groupKey:"shirkuh"}});
 const qs:Array<[string,QuestionType]> = [["کیفیت محصولات را چگونه ارزیابی می‌کنید؟",QuestionType.SCALE],["قیمت و شرایط خرید چطور بود؟",QuestionType.SCALE],["برخورد و خدمات‌رسانی فروشگاه را چگونه ارزیابی می‌کنید؟",QuestionType.SCALE],["آیا تمایل دارید همکاری برای مناسبت‌های آینده ادامه یابد؟",QuestionType.YES_NO]];
 for(let i=0;i<qs.length;i++) await db.question.upsert({where:{id:"seed-"+i},update:{text:qs[i][0],type:qs[i][1],active:true,sortOrder:i},create:{id:"seed-"+i,text:qs[i][0],type:qs[i][1],sortOrder:i,surveyId:survey.id}});
}
main().finally(()=>db.$disconnect());
