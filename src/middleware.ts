import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req){
        if(req.nextUrl.pathname.startsWith('/app/intro') && !req.nextauth.token) {
            return NextResponse.rewrite(new URL("/app/login?message=You are not authorized to access this page", req.url))
        }
        
    },
    {
        callbacks:{
            authorized:({token})=> !!token,
        }
    }
)


export const config = { 
    matcher: ["/app/intro/:path*"]
 }