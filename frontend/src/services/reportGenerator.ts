import { FullAnalysisRecord } from '../types/analysis';

export function exportAnalysisAsJson(record: FullAnalysisRecord): void {
  // Strip imageThumbnail if present for privacy
  const exportData = {
    report_metadata: {
      generated_at: new Date().toISOString(),
      platform: 'AI Face Analyzer',
      version: '1.0.0',
      notice: 'This report is generated for educational and cosmetic awareness. It is NOT a medical diagnosis.'
    },
    analysis_id: record.id,
    timestamp: record.timestamp,
    face_geometry: {
      estimated_shape: record.faceShape.shape,
      is_conclusive: record.faceShape.isConclusive,
      confidence_label: record.faceShape.confidenceLabel,
      rationale: record.faceShape.primaryRationale,
      measurements: record.faceShape.measurements,
      geometric_factors: record.faceShape.geometricFactors,
      disclaimer: record.faceShape.disclaimer,
    },
    skin_features: {
      is_configured: record.skinAnalysis.isConfigured,
      status: record.skinAnalysis.statusMessage,
      model_version: record.skinAnalysis.modelVersion || 'unconfigured',
      total_detections: record.skinAnalysis.totalDetections,
      detections: record.skinAnalysis.detections.map(d => ({
        class: d.className,
        model_confidence: d.confidence,
        confidence_label: d.confidenceLabel,
        box_normalized: d.boxNormalized
      })),
      photo_quality_warnings: record.skinAnalysis.qualityAssessment?.warnings || []
    },
    capture_condition_notes: record.captureConditionNotes || 'None specified'
  };

  const jsonStr = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ai_face_analysis_${record.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function printAnalysisReport(record: FullAnalysisRecord): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Analysis Report — AI Face Analyzer</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #23201e;
          background: #ffffff;
          padding: 40px;
          line-height: 1.5;
        }
        .header {
          border-bottom: 2px solid #e7e5e4;
          padding-bottom: 20px;
          margin-bottom: 24px;
        }
        .title {
          font-size: 24px;
          font-weight: 700;
          color: #4f6d5e;
          margin: 0 0 6px 0;
        }
        .meta {
          font-size: 13px;
          color: #78716c;
        }
        .card {
          border: 1px solid #e7e5e4;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 20px;
          background: #faf8f5;
        }
        .card h3 {
          margin-top: 0;
          color: #292524;
          font-size: 16px;
          border-bottom: 1px solid #e7e5e4;
          padding-bottom: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          margin-top: 10px;
        }
        th, td {
          padding: 8px;
          text-align: left;
          border-bottom: 1px solid #e7e5e4;
        }
        th {
          background: #f5f5f4;
          font-weight: 600;
        }
        .badge {
          display: inline-block;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          background: #e7e5e4;
        }
        .disclaimer-box {
          margin-top: 30px;
          padding: 14px;
          border-left: 4px solid #c97a7e;
          background: #fff5f5;
          font-size: 12px;
          color: #57534e;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="title">AI Face Analyzer — Personal Analysis Report</h1>
        <div class="meta">Report ID: ${record.id} | Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</div>
      </div>

      <div class="card">
        <h3>1. Geometric Face-Shape Estimation</h3>
        <p><strong>Estimated Shape:</strong> <span class="badge">${record.faceShape.shape}</span> (${record.faceShape.confidenceLabel})</p>
        <p><em>Rationale:</em> ${record.faceShape.primaryRationale}</p>
        <table>
          <thead>
            <tr>
              <th>Proportional Metric</th>
              <th>Measured Value</th>
              <th>Interpretation</th>
            </tr>
          </thead>
          <tbody>
            ${record.faceShape.geometricFactors.map(f => `
              <tr>
                <td><strong>${f.factor}</strong></td>
                <td>${f.measuredValue}</td>
                <td>${f.interpretation}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3>2. Visible Skin-Feature Detections</h3>
        ${record.skinAnalysis.isConfigured ? `
          <p><strong>Total Detected Features:</strong> ${record.skinAnalysis.totalDetections}</p>
          <p><strong>Model Version:</strong> ${record.skinAnalysis.modelVersion || 'YOLOv11-skin'} (${record.skinAnalysis.device || 'CPU'})</p>
          ${record.skinAnalysis.detections.length > 0 ? `
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Visual Feature</th>
                  <th>Model Confidence Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${record.skinAnalysis.detections.map((d, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td><strong>${d.className}</strong></td>
                    <td>${(d.confidence * 100).toFixed(0)}% (experimental model score)</td>
                    <td>Detected</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : '<p>No supported skin features detected exceeding the confidence threshold.</p>'}
        ` : `
          <p><strong>Model Status:</strong> Skin-feature detector weights were not configured during this session.</p>
          <p>Facial landmark geometry was successfully evaluated.</p>
        `}
      </div>

      <div class="disclaimer-box">
        <strong>IMPORTANT MEDICAL & EDUCATIONAL DISCLAIMER:</strong><br/>
        This platform is an educational and cosmetic-awareness tool, not a medical diagnostic system.
        It does not diagnose dermatological diseases, guarantee skin types, prescribe pharmaceutical treatments,
        or replace clinical assessment by a board-certified dermatologist. Differences between photos taken at
        different times may stem from variations in lighting, angle, camera focal length, or facial expression,
        and do not constitute clinical progression.
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
