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
  notes: string | null; // Notes, string or null
  refNo1: string | null; // Reference number 1, string or null
  refNo2: string | null; // Reference number 2, string or null
  refNo3: string | null; // Reference number 3, string or null
  refNote1: string | null; // Reference number 3, string or null
  refNote2: string | null; // Reference number 3, string or null
  refNote3: string | null; // Reference number 3, string or null
  refDate: Date | null; // Reference date, date or null
  refDate2: Date | null; // Reference date, date or null
  refDate3: Date | null; // Reference date, date or null
  documents: Document[]; // List of documents
}
