import {PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { PineconeStore } from "@langchain/pinecone";
import { embeddings , pineconIndex, namespace} from "./pinecone.js";

// 1 Load PDF

const loader = new PDFLoader("data/company-policy.pdf");
const docs = await loader.load();
console.log(docs);

// 2. Chunks them

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize : 500,
    chunkOverlap: 100,
});

const chunks = await splitter.splitDocuments(docs);
console.log("chunks created", chunks);

// embeddings store in vector db 

await PineconeStore.fromDocuments(chunks, embeddings, {
    pineconeIndex : pineconIndex,
    namespace
});

console.log("all data stored in vector db");