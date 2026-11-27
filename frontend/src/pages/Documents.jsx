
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

  // Uploaded documents
  const [documents, setDocuments] = useState([]);

  // Upload loading state
  const [isUploading, setIsUploading] = useState(false);

  // Error message
  const [error, setError] = useState("");

  // Handle file selection
  function handleFileChange(event) {

    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);
  }


  // Handle actual PDF upload
  async function handleUpload() {

    if (!selectedFile) {
      setError("Please select a PDF first.");
      return;
    }

    // Create FormData
    const formData = new FormData();

    formData.append("file", selectedFile);

    try {

      setIsUploading(true);
      setError("");

      // Send PDF to FastAPI backend
      const response = await fetch(
        "http://127.0.0.1:8000/upload-pdf",
        {
          method: "POST",
          body: formData
        }
      );

      // Check API response
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "PDF upload failed.");
      }

      // Create document object using backend response
      const newDocument = {
        id: Date.now(),
        name: data.filename,
        size: (selectedFile.size / (1024 * 1024)).toFixed(2) + " MB",
        status: data.total_characters > 0
          ? "Processed"
          : "No Text Found",
        totalPages: data.total_pages,
        totalCharacters: data.total_characters
      };

      // Add document to list
      setDocuments((previousDocuments) => [
        ...previousDocuments,
        newDocument
      ]);

      setSelectedFile(null);

      // Reset file input
      document.getElementById("document-upload").value = "";

      alert("PDF uploaded and processed successfully!");

    } catch (error) {

      setError(error.message);

    } finally {

      setIsUploading(false);

    }
  }


  // Delete document from frontend list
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

        {error && (
          <p className="upload-error">
            {error}
          </p>
        )}

        <button
          className="primary-button"
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
        >
          {isUploading ? "Uploading..." : "Upload Document"}
        </button>

        <small>Supported format: PDF</small>

      </div>


      {/* Uploaded Documents */}
      <div className="documents-list-section">

        <div className="documents-list-heading">
          <h2>Uploaded Documents</h2>

          <span>{documents.length} Documents</span>
        </div>


        {documents.length === 0 ? (

          <p>No documents uploaded yet.</p>

        ) : (

          documents.map((doc) => {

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
                  <p>
                    {doc.size} | {doc.totalPages} Pages
                  </p>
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

          })

        )}

      </div>

    </div>

  );

}

export default Documents;
