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
  refDate: Date | null; // Reference date, date or null
  documents: Document[]; // List of documents
}

// Example usage
// const exampleRequest: BranchRequest = {
//     prodType: 1,
//     rmCode: 123,
//     rmType: 456,
//     custId: '1234567890',
//     serviceId: 7890123456,
//     notes: null,
//     refNo1: null,
//     refNo2: null,
//     refNo3: null,
//     refDate: null,
//     documents: [
//         {
//             fileName: 'document1.pdf',
//             fileContent: 'base64encodedstring',
//             fileContentType: 'application/pdf',
//             notes: 'Sample document'
//         }
//     ]
// };
