const verified=new WeakSet<Request>();
export function markRenderAdmin(request:Request){verified.add(request)}
export function isRenderAdmin(request:Request){return verified.has(request)}
