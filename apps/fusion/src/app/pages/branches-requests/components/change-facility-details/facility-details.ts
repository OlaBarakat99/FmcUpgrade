interface Document {
    fileName: string; // File name
    fileContent: string; // File content as a base64 string
    fileContentType: string; // MIME type of the file
    notes: string; // Notes about the document
  }
  
  export interface BranchRequest {
    prodType: number; // Product type, integer
    rmCode: number; // Request code, integer
    rmType: number; // Request type, integer
    custId: string; // Customer ID, string
    serviceId: number; // Service ID, long integer
    refNo1: string | null; // Notes, string or null
    refNote1: string | null; // Reference number 1, string or null
    documents: Document[]; // List of documents
  }