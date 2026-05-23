export {}
declare global {
  namespace Express {
    interface Request {
      // We append our custom context fields here safely
      institutionId?: string;
      userId?: string;
      userRole?: "admin" | "student" | "lecturer";
    }
  }
}