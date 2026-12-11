
import { useEffect, useRef, useState } from "react";

import {
  FileImage,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon
} from "lucide-react";

import { jsPDF } from "jspdf";

import { analyzeMedicalImage } from "../services/api";
import { addHistory } from "../services/history";

// Maximum image upload size: 30 MB
const MAX_FILE_SIZE = 30 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

export default function ImageAnalysis() {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  // ============================================================
  // IMAGE PREVIEW
  // ============================================================

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  // ============================================================
  // VALIDATE IMAGE
  // ============================================================

  function handleFile(selectedFile) {
    setError("");
    setResult("");

    if (!selectedFile) return;

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Image size must be less than or equal to 30 MB.");
      return;
    }

    setFile(selectedFile);
  }

  // ============================================================
  // FILE INPUT
  // ============================================================

  function handleInputChange(event) {
    handleFile(event.target.files?.[0]);
    event.target.value = "";
  }

  // ============================================================
  // DRAG AND DROP
  // ============================================================

  function handleDragOver(event) {
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(event) {
    event.preventDefault();
    setDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    handleFile(droppedFile);
  }

  // ============================================================
  // ANALYZE IMAGE
  // ============================================================

  async function analyze() {
    if (!file || loading) return;

    setLoading(true);
    setResult("");
    setError("");

    try {
      const formData = new FormData();

      formData.append("image", file, file.name);

      console.log("Uploading image:", file.name);
      console.log("Image size:", file.size);
      console.log("Image type:", file.type);

      const response = await analyzeMedicalImage(formData);

      const analysis = response?.result;

      if (
        typeof analysis !== "string" ||
        !analysis.trim()
      ) {
        throw new Error(
          "The AI service returned an empty result."
        );
      }

      setResult(analysis);

      addHistory(
        "Image",
        "Image analysis: " + file.name,
        "Completed"
      );

    } catch (err) {
      console.error("Image Analysis Error:", err);

      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Could not reach the AI service.";

      setError(message);

      addHistory(
        "Image",
        "Image analysis: " + file.name,
        "Failed"
      );

    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // RESET ANALYSIS
  // ============================================================

  function resetAnalysis() {
    if (loading) return;

    setFile(null);
    setResult("");
    setError("");
    setDragging(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  // ============================================================
  // DOWNLOAD PDF REPORT
  // ============================================================

  function downloadReport() {
    if (!result) {
      setError("No analysis result available to download.");
      return;
    }

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      const footerY = pageHeight - 12;
      const bottomLimit = footerY - 10;

      let y = 22;

      // Document metadata
      doc.setProperties({
        title: "MedAI Image Analysis Report",
        subject: "AI-assisted educational image analysis",
        author: "MedAI",
        creator: "MedAI Application"
      });

      // Add text with automatic page breaks
      function addWrappedText(text, options = {}) {
        const {
          fontSize = 10.5,
          fontStyle = "normal",
          color = [55, 55, 55],
          lineHeight = 5.5
        } = options;

        doc.setFont("helvetica", fontStyle);
        doc.setFontSize(fontSize);
        doc.setTextColor(...color);

        const lines = doc.splitTextToSize(
          String(text),
          contentWidth
        );

        for (const line of lines) {
          if (y + lineHeight > bottomLimit) {
            doc.addPage();
            y = 20;
          }

          doc.text(line, margin, y);
          y += lineHeight;
        }
      }

      // Add section heading
      function addSectionHeading(heading, color = [25, 75, 115]) {
        y += 5;

        addWrappedText(heading, {
          fontSize: 12,
          fontStyle: "bold",
          color,
          lineHeight: 7
        });

        y += 2;
      }

      // ========================================================
      // HEADER
      // ========================================================

      doc.setFont("helvetica", "bold");
      doc.setFontSize(23);
      doc.setTextColor(25, 75, 115);

      doc.text("MedAI", margin, y);

      y += 9;

      doc.setFontSize(13);
      doc.setTextColor(45, 45, 45);

      doc.text("IMAGE ANALYSIS REPORT", margin, y);

      y += 5;

      doc.setDrawColor(100, 150, 190);
      doc.setLineWidth(0.6);

      doc.line(
        margin,
        y,
        pageWidth - margin,
        y
      );

      y += 10;

      // ========================================================
      // REPORT INFORMATION
      // ========================================================

      addSectionHeading("REPORT INFORMATION");

      addWrappedText(
        `Image Name: ${file?.name || "Uploaded image"}`
      );

      addWrappedText(
        `Image Size: ${
          file
            ? (file.size / (1024 * 1024)).toFixed(2) + " MB"
            : "Not available"
        }`
      );

      addWrappedText(
        `Generated On: ${new Date().toLocaleString()}`
      );

      // ========================================================
      // AI ANALYSIS
      // ========================================================

      addSectionHeading("AI ANALYSIS RESULTS");

      addWrappedText(result, {
        fontSize: 10.5,
        lineHeight: 5.5,
        color: [45, 45, 45]
      });

      // ========================================================
      // MEDICAL DISCLAIMER
      // ========================================================

      addSectionHeading(
        "MEDICAL DISCLAIMER",
        [180, 90, 35]
      );

      addWrappedText(
        "This report contains AI-generated educational information only. " +
        "It is not a medical diagnosis and should not be used for medical " +
        "decision-making. AI-generated observations may be inaccurate. " +
        "Always consult a qualified healthcare professional for proper " +
        "medical examination, diagnosis and treatment.",
        {
          fontSize: 9.5,
          lineHeight: 5,
          color: [90, 90, 90]
        }
      );

      // ========================================================
      // FOOTER ON EVERY PAGE
      // ========================================================

      const totalPages = doc.internal.getNumberOfPages();

      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);

        doc.setDrawColor(210, 210, 210);

        doc.line(
          margin,
          footerY - 5,
          pageWidth - margin,
          footerY - 5
        );

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);

        doc.text(
          "MedAI - AI-assisted educational report",
          margin,
          footerY
        );

        doc.text(
          `Page ${page} of ${totalPages}`,
          pageWidth - margin,
          footerY,
          { align: "right" }
        );
      }

      // ========================================================
      // DOWNLOAD PDF
      // ========================================================

      doc.save("MedAI-Image-Analysis-Report.pdf");

      console.log("PDF report downloaded successfully.");

    } catch (err) {
      console.error("PDF Generation Error:", err);

      setError(
        "Could not generate the PDF report. Please try again."
      );
    }
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="image-analysis-page">

      {/* PAGE HEADER */}

      <div className="page-head image-page-head">
        <div>
          <span className="eyebrow">
            AI IMAGE INTELLIGENCE
          </span>

          <h1>Visual Health Assistant</h1>

          <p>
            Upload a medical image for AI-assisted educational analysis.
          </p>
        </div>

        <div className="image-ai-status">
          <span className="image-status-dot"></span>
          AI Assistant
        </div>
      </div>

      {/* MAIN GRID */}

      <div className="image-grid">

        {/* UPLOAD PANEL */}

        <section className="panel image-upload-panel">

          <div className="panel-head">
            <div>
              <h2>Upload Image</h2>
              <p>Select a clear medical image</p>
            </div>

            <FileImage size={21} />
          </div>

          {!file ? (

            <div
              className={`upload-zone ${
                dragging ? "drag-active" : ""
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >

              <div className="upload-icon">
                <Upload size={27} />
              </div>

              <h3>Upload your medical image</h3>

              <p>
                Drag and drop your image here
                <br />
                or browse your device
              </p>

              <button
                type="button"
                className="image-browse-btn"
                onClick={() => inputRef.current?.click()}
              >
                <ImageIcon size={16} />
                Browse Image
              </button>

              <span>
                JPG, PNG, WEBP · Maximum 30 MB
              </span>

              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInputChange}
                hidden
              />

            </div>

          ) : (

            <div className="image-selected">

              <div className="image-selected-head">

                <span>
                  <CheckCircle2 size={16} />
                  Image selected
                </span>

                <button
                  type="button"
                  className="image-remove-btn"
                  onClick={resetAnalysis}
                  disabled={loading}
                  title="Remove image"
                >
                  <X size={17} />
                </button>

              </div>

              <div className="image-preview">
                <img
                  src={preview}
                  alt="Uploaded medical image preview"
                />
              </div>

              <div className="image-file-info">

                <FileImage size={20} />

                <div>
                  <b>{file.name}</b>

                  <span>
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>

              </div>

              <button
                type="button"
                className="image-change-btn"
                onClick={() => inputRef.current?.click()}
                disabled={loading}
              >
                Change Image
              </button>

              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInputChange}
                hidden
              />

            </div>

          )}

          {/* ERROR MESSAGE */}

          {error && (
            <div className="image-error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* ANALYZE BUTTON */}

          <button
            type="button"
            className="primary-btn full image-analyze-btn"
            disabled={!file || loading}
            onClick={analyze}
          >

            {loading ? (
              <>
                <RefreshCw
                  size={18}
                  className="image-spin"
                />
                Analyzing Image...
              </>
            ) : (
              <>
                <ScanSearch size={18} />
                Analyze Image
              </>
            )}

          </button>

          {loading && (
            <div className="image-progress">

              <div className="image-progress-track">
                <div className="image-progress-bar"></div>
              </div>

              <p>
                AI is processing your image. Please wait...
              </p>

            </div>
          )}

        </section>

        {/* RESULT PANEL */}

        <section className="panel result-panel image-result-panel">

          <div className="panel-head">

            <div>
              <h2>Analysis Results</h2>
              <p>AI-generated educational observations</p>
            </div>

            <Sparkles size={21} />

          </div>

          {result ? (

            <div className="result-content image-result-content">

              <div className="result-badge">
                <CheckCircle2 size={14} />
                Analysis completed
              </div>

              <div className="image-result-heading">
                <Sparkles size={18} />
                <h3>AI Observations</h3>
              </div>

              <div className="image-result-text">
                {result}
              </div>

              <div className="image-result-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={downloadReport}
                >
                  <Download size={16} />
                  Download PDF Report
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetAnalysis}
                >
                  <RefreshCw size={16} />
                  New Analysis
                </button>

              </div>

            </div>

          ) : (

            <div className="empty-result">

              <div className="image-empty-icon">

                {loading ? (
                  <RefreshCw
                    size={32}
                    className="image-spin"
                  />
                ) : (
                  <ScanSearch size={35} />
                )}

              </div>

              <h3>
                {loading
                  ? "Analyzing your image"
                  : "No analysis yet"}
              </h3>

              <p>
                {loading
                  ? "Your AI assistant is processing the uploaded image."
                  : "Upload an image and click Analyze Image to see the results here."}
              </p>

            </div>

          )}

        </section>

      </div>

      {/* MEDICAL DISCLAIMER */}

      <div className="medical-notice image-medical-notice">

        <ShieldAlert size={21} />

        <div>
          <b>Important Medical Disclaimer</b>

          <p>
            AI-generated image analysis is for educational purposes only.
            It cannot confirm a disease or replace a professional medical
            examination. Always consult a qualified healthcare professional.
          </p>
        </div>

      </div>

    </div>
  );
}
