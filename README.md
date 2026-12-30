<div align="center">

# Company Policy Assistant

Ask a question about a policy handbook and use the most relevant PDF passages to guide the answer.

[![License unspecified](https://img.shields.io/badge/license-unspecified-64748b)](#license)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![LangChain.js](https://img.shields.io/badge/LangChain.js-1C3C3C?logo=langchain&logoColor=white)
![Pinecone](https://img.shields.io/badge/Pinecone-102B46)
![Groq](https://img.shields.io/badge/Groq-C2410C)
![Status](https://img.shields.io/badge/status-prototype-0369A1)

[Workflow](#workflow) · [Quick start](#quick-start) · [Demo](#demo) · [Contributing](#contributing)

</div>

## Overview

How many unused leave days can an employee carry forward? A general-purpose model may know common HR practices, but the answer depends on the employer's handbook. This Node.js prototype uses **retrieval-augmented generation (RAG)** to supply the model with text from a specific PDF.

### Key features

- **Index a handbook once.** Extract PDF text, split it into overlapping chunks and store their embeddings in Pinecone.
- **Retrieve by meaning.** Search the handbook for up to three passages related to the question.
- **Handle missing information.** Prompt the model to answer from the retrieved passages and say “i dont know” when evidence is missing.
- **Inspect the retrieval step.** Compare the RAG path in [ask.js](src/ask.js) with the direct model call in [server.js](server.js). The scripts use different questions.



## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Pipeline["Application Pipeline"]
        A["Server Smoke Test<br/>server.js"]
        B["Question Answering<br/>ask.js"]
        C["Policy Ingestion<br/>ingest.js"]
    end

    subgraph Core["Model & Retrieval Layer"]
        D["LLM Wrapper<br/>llm.js"]
        E["Vector Store Access<br/>pinecone.js"]
        F["Index Setup<br/>createindex.js"]
    end

    G{{"Groq API"}}
    H[("Pinecone Vector Database")]

    A -->|Sends prompt| D
    B -->|Retrieves context| E
    B -->|Grounded prompt| D
    C -->|Embeds chunks| E
    E -->|Stores and retrieves vectors| H
    D -->|Invokes LLM| G
    F -->|Configures index| H

    classDef blue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
    classDef amber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
    classDef green fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d

    class A,B,C blue
    class D,E,F amber
    class G,H green
```


## Workflow

```mermaid
flowchart TD
    subgraph Indexing
        A[Policy PDF] --> B[Extract and split text]
        B --> C[Embed passages]
    end
    C --> D[(Pinecone index)]
    subgraph Retrieval
        E[Question in ask.js] --> F[Embed question]
        F --> G[Cosine similarity search]
    end
    D --> G
    G --> H[Up to three passages]
    E --> I[Question and context]
    H --> I
    I --> J[GPT-OSS via Groq]
    J --> K[Terminal answer]
    style D fill:#124559,color:#fff,stroke:#124559
    style K fill:#11645b,color:#fff,stroke:#11645b
```

## Tech stack

| Layer | Implementation | Configuration |
| --- | --- | --- |
| Runtime | Node.js and JavaScript | ES modules, dotenv |
| Document processing | LangChain.js, PDFLoader and pdf-parse | 500-character chunks, 100-character overlap |
| Embeddings | Pinecone Inference | `multilingual-e5-large`, 1,024 dimensions |
| Retrieval | Pinecone serverless | Cosine similarity, top 3, namespace `novabyte-policy` |
| Generation | Groq via ChatGroq | `openai/gpt-oss-120b`, temperature 0 |

## Project structure

```text
rag-company-policy-assistant/
|-- .github/
|   `-- ISSUE_TEMPLATE/
|       `-- bug_report.md
|-- data/
|   `-- company-policy.pdf    # Input handbook
|-- src/
|   |-- createindex.js        # Provision the Pinecone index
|   |-- ingest.js             # Load, chunk, embed and store the PDF
|   |-- pinecone.js           # Embeddings, index and namespace
|   |-- ask.js                # Retrieve passages and generate an answer
|   `-- llm.js                # Groq model configuration
|-- .env.example             # Empty credential template
|-- CONTRIBUTING.md
|-- package-lock.json
|-- package.json
|-- README.md
`-- server.js                # Standalone direct model call
```

## Quick start

Use Node.js 24 with npm, a [Pinecone account](https://app.pinecone.io/) with access to hosted embeddings and a [Groq API key](https://console.groq.com/keys). Run commands from the repository root.

> [!IMPORTANT]
> Use a document approved for external processing. Ingestion sends content to Pinecone and prints document text locally. The question and retrieved passages go to Groq. Provider usage may incur charges.

### 1. Clone and install

```bash
git clone https://github.com/Aakashpathak805/rag-company-policy-assistant.git
cd rag-company-policy-assistant
npm ci --legacy-peer-deps
```

The current lockfile needs legacy peer resolution because of a dotenv peer dependency conflict.

### 2. Configure local credentials

If you already have a local `.env`, keep it and add any missing variables. Otherwise copy the template.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS or Linux**

```bash
cp .env.example .env
```

Fill in both values in your local `.env`. Keep the example file empty.

```dotenv
PINECONE_API_KEY=
GROQ_API_KEY=
```

### 3. Create the index once

```bash
node src/createindex.js
```

Skip this step if your Pinecone project already has a compatible `company-policy` index. The script requests a 1,024-dimensional cosine index in AWS `us-east-1`. Confirm it is ready before continuing.

### 4. Ingest the handbook

```bash
node src/ingest.js
```

Look for `all data stored in vector db`. Repeated ingestion can create duplicate records. Reuse the populated namespace for subsequent questions.

### 5. Run the RAG example

```bash
node src/ask.js
```

The script prints one answer and exits. Its built-in question asks about **Amazon**, while the handbook covers **NovaByte**. Use this as a check for unsupported answers. The fallback is a prompt instruction, so the model may still answer incorrectly.

For a separate Groq connectivity check, run `node server.js`. This script bypasses Pinecone and does not start an HTTP server.

## Demo

| Scenario | Expected behavior |
| --- | --- |
| Built-in question about Amazon remote work | Acknowledge that the handbook does not establish Amazon policy. |
| Reference question about NovaByte leave carryover | The handbook permits up to 12 unused paid leave days to carry forward. |

These are reference expectations. Only the first question runs in the supplied RAG script. The current interface has no interactive input or page citations.

<!-- Add a sanitized recording at docs/demo.gif, then uncomment the next line. -->
<!-- ![Terminal showing the policy question and the assistant response](docs/demo.gif) -->

## Contributing

See the [contribution guide](CONTRIBUTING.md) for setup and pull request instructions. To report a reproducible issue, [open a bug report](https://github.com/Aakashpathak805/rag-company-policy-assistant/issues/new?template=bug_report.md).

## License

No license is specified for this repository. Contact [Aakash Pathak](https://github.com/Aakashpathak805) for permission to reuse or redistribute the project.
