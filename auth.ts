import {NextAuthOptions} from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";
export const authOptions:NextAuthOptions={
 providers:[KeycloakProvider({clientId:process.env.KEYCLOAK_CLIENT_ID||"nazar-sanji",clientSecret:process.env.KEYCLOAK_CLIENT_SECRET||"",issuer:process.env.KEYCLOAK_ISSUER||"http://localhost:8080/realms/electro-kavir"})],
 session:{strategy:"jwt"},
 callbacks:{
  async jwt({token,account,profile}){if(account) token.accessToken=account.access_token;if(profile){const p=profile as {realm_access?:{roles?:string[]}};token.roles=p.realm_access?.roles||[]}return token},
  async session({session,token}){(session as any).accessToken=token.accessToken;(session.user as any).roles=token.roles||[];return session}
 },
 pages:{signIn:"/api/auth/signin"}
};
