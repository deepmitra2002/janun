export function sourceAdminAllowed(request:Request,adminEmail:string|undefined):boolean {
 const id=request.headers.get('oai-authenticated-user-id');
 const email=request.headers.get('oai-authenticated-user-email');
 // The configured list contains only explicitly authorized owner/admin accounts.
 // Hosting supplies these identity headers; client-supplied email fields are never trusted.
 const allowed=(adminEmail||'').split(',').map(value=>value.trim().toLowerCase()).filter(Boolean);
 return !!id&&!!email&&allowed.includes(email.trim().toLowerCase());
}
