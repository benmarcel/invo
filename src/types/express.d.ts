export {}
declare global {
  namespace Express {
    interface Request {
      // We append our custom context fields here safely
      tenantId?: string;
      userId?: string;
      userRole?: "owner" | "admin" | "viewer";
    }
  }
}