import {NextAuthOptions} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
export const authOptions:NextAuthOptions={
 providers:[CredentialsProvider({name:"ورود داخلی",credentials:{username:{label:"نام کاربری",type:"text"},password:{label:"رمز عبور",type:"password"}},async authorize(credentials){if(!credentials?.username||!credentials?.password)return null;const username=process.env.ADMIN_USERNAME||"admin";const password=process.env.ADMIN_PASSWORD||"change-this-admin-password";if(credentials.username===username&&credentials.password===password)return {id:"internal-admin",name:"مدیر منابع انسانی",email:"admin@local"};return null;}})],
 session:{strategy:"jwt",maxAge:86400,updateAge:3600},
 callbacks:{async jwt({token,user}){if(user){token.role="survey-admin";token.name=user.name}return token},async session({session,token}){(session.user as any).role=token.role;return session}},
 pages:{signIn:"/login"}
};
