
import { useState } from "react";

import {
  UploadCloud,
  FileText,
  FileCheck,
  Clock,
  Trash2
} from "lucide-react";

import "./Documents.css";

function Documents() {

  // Selected PDF file
  const [selectedFile, setSelectedFile] = useState(null);

  // Demo documents
  const [documents, setDocuments] = useState([
    {
      id: 1,
      name: "Annual_Report_2025.pdf",
      size: "2.4 MB",
      status: "Processed"
    },
    { 
      id: 2,
      name: "Financial_Statement.pdf",
      size: "1.8 MB",
      status: "Processing"
    },
    { 
      id: 3,
      name: "Anual_Statement.pdf",
      size: "4.8 MB",
      status: "Processed"
    }
  ]);

  // Handle file selection
  function handleFileChange(event) {

    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      alert("Please select a PDF file.");
      return;
    }

    setSelectedFile(file);
  }

  // Handle upload button
  function handleUpload() {

    if (!selectedFile) {
      alert("Please select a PDF first.");
      return;
    }

    const newDocument = {
      id: Date.now(),
      name: selectedFile.name,
      size: (selectedFile.size / (1024 * 1024)).toFixed(2) + " MB",
      status: "Pending"
    };

    setDocuments([...documents, newDocument]);

    setSelectedFile(null);

    alert("Document added to the demo list. Backend upload is not connected yet.");
  }

  // Delete document
  function handleDelete(id) {

    const updatedDocuments = documents.filter(
      (doc) => doc.id !== id
    );

    setDocuments(updatedDocuments);
  }

  return (

    <div className="documents-page">

      {/* Page Heading */}
      <div className="documents-heading">
        <div>
          <h1>Documents</h1>
          <p>Upload and manage your financial documents.</p>
        </div>
      </div>


      {/* Upload Section */}
      <div className="upload-section">

        <UploadCloud size={42} />

        <h2>Upload Financial Documents</h2>

        <p>
          Select financial PDF documents to start analysis.
        </p>

        <label
          htmlFor="document-upload"
          className="upload-button"
        >
          <UploadCloud size={18} />
          Choose PDF
        </label>

        <input
          type="file"
          id="document-upload"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          hidden
        />

        {selectedFile && (
          <div className="selected-file">
            <FileText size={18} />

            <span>{selectedFile.name}</span>
          </div>
        )}

        <button
          className="primary-button"
          onClick={handleUpload}
          disabled={!selectedFile}
        >
          Upload Document
        </button>

        <small>Supported format: PDF</small>

      </div>


      {/* Uploaded Documents */}
      <div className="documents-list-section">

        <div className="documents-list-heading">
          <h2>Uploaded Documents</h2>

          <span>{documents.length} Documents</span>
        </div>


        {documents.map((doc) => {

          let StatusIcon = Clock;

          if (doc.status === "Processed") {
            StatusIcon = FileCheck;
          }

          return (

            <div className="document-item" key={doc.id}>

              <div className="document-icon">
                <FileText size={23} />
              </div>

              <div className="document-info">
                <h3>{doc.name}</h3>
                <p>{doc.size}</p>
              </div>

              <span
                className={`document-status ${
                  doc.status === "Processed"
                    ? "processed"
                    : "processing"
                }`}
              >
                <StatusIcon size={15} />
                {doc.status}
              </span>

              <button
                className="delete-button"
                onClick={() => handleDelete(doc.id)}
              >
                <Trash2 size={18} />
              </button>

            </div>

          );

        })}

      </div>

    </div>

  );

}

export default Documents;
