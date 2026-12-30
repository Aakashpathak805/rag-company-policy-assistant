import getLlmResponse from "./llm.js";
import {getVectorStore} from "./pinecone.js";

let question = "how many days work from home  can a Amazon employee do";

let vectorStore = await getVectorStore();

const result = await vectorStore.similaritySearch(question, 3);

const context = result.map((docs) => docs.pageContent).join("\n");

const prompt = `Answer the questions from this context 
if the answer is not in the context just say "i dont know"

context: ${context}

question: ${question}
`;

const response = await getLlmResponse(prompt);

console.log(response);