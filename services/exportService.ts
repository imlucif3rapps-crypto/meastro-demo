import { Threat, AnalysisResult } from "../types";

export const exportToCSV = (threats: Threat[]) => {
  const headers = ["ThreatID", "Title", "Category", "Severity", "Description", "Impact", "Recommendations", "AffectedAssets"];
  
  const rows = threats.map(t => [
    t.id,
    t.title,
    t.category,
    t.severity,
    `"${t.description.replace(/"/g, '""')}"`, // Escape quotes
    `"${t.impact.replace(/"/g, '""')}"`,
    `"${t.mitigation.replace(/"/g, '""')}"`,
    `"${t.assets.join(', ')}"`
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `meastro_threat_report_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = (threats: Threat[], analysis: AnalysisResult | null) => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Color config
  const primaryColor = [15, 23, 42]; // Slate 900
  const accentColor = [59, 130, 246]; // Blue 500

  // 1. Cover Page
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 297, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("MEASTRO", 20, 120);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);
  doc.text("Agent-Threat Modeling Report", 20, 130);
  
  doc.setFontSize(12);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 250);
  doc.text("Confidential Security Assessment", 20, 258);

  doc.addPage();

  // 2. Executive Summary
  doc.setFillColor(255, 255, 255);
  doc.setTextColor(0, 0, 0);
  
  doc.setFontSize(18);
  doc.setTextColor(...accentColor);
  doc.text("Executive Summary", 14, 20);
  
  doc.setFontSize(11);
  doc.setTextColor(50, 50, 50);
  const summaryText = analysis?.summary || "No summary available.";
  const splitSummary = doc.splitTextToSize(summaryText, 180);
  doc.text(splitSummary, 14, 30);

  let currentY = 30 + (splitSummary.length * 5) + 10;

  // 3. Extracted Points
  doc.setFontSize(14);
  doc.setTextColor(...accentColor);
  doc.text("Key Findings", 14, currentY);
  currentY += 10;

  doc.setFontSize(10);
  doc.setTextColor(0,0,0);
  
  const addList = (title: string, items: string[]) => {
      doc.setFont("helvetica", "bold");
      doc.text(title, 14, currentY);
      currentY += 5;
      doc.setFont("helvetica", "normal");
      items.forEach(item => {
        const lines = doc.splitTextToSize(`• ${item}`, 170);
        doc.text(lines, 18, currentY);
        currentY += (lines.length * 4) + 1;
        if (currentY > 280) {
            doc.addPage();
            currentY = 20;
        }
      });
      currentY += 5;
  };

  if (analysis) {
    addList("Critical Assets", analysis.assets);
    addList("Detected Anomalies", analysis.anomalies);
    addList("Operational Constraints", analysis.constraints);
  }

  doc.addPage();

  // 4. Threat Matrix
  doc.setFontSize(18);
  doc.setTextColor(...accentColor);
  doc.text("Threat Matrix", 14, 20);
  
  const tableData = threats.map(t => [
      t.id, 
      t.title, 
      t.category, 
      t.severity, 
      t.impact
  ]);

  (doc as any).autoTable({
      startY: 25,
      head: [['ID', 'Title', 'Category', 'Severity', 'Impact']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: primaryColor },
      styles: { fontSize: 8 },
      columnStyles: {
          0: { cellWidth: 15 },
          4: { cellWidth: 60 }
      }
  });

  doc.addPage();

  // 5. Detailed Threats
  doc.setFontSize(18);
  doc.setTextColor(...accentColor);
  doc.text("Detailed Threat Analysis", 14, 20);
  currentY = 30;

  threats.forEach((threat, index) => {
      if (currentY > 220) {
          doc.addPage();
          currentY = 20;
      }

      // Header Box
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(14, currentY, 182, 12, 'F');
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text(`${threat.id} - ${threat.title}`, 16, currentY + 8);
      
      // Badges
      const sevColor = threat.severity === 'Critical' ? [220, 38, 38] : 
                       threat.severity === 'High' ? [234, 88, 12] :
                       threat.severity === 'Medium' ? [202, 138, 4] : [22, 163, 74];
      
      doc.setTextColor(...sevColor);
      doc.setFontSize(9);
      doc.text(threat.severity.toUpperCase(), 170, currentY + 8, { align: 'right' });

      currentY += 18;

      // Details
      doc.setTextColor(60, 60, 60);
      doc.setFont("helvetica", "bold");
      doc.text("Category:", 14, currentY);
      doc.setFont("helvetica", "normal");
      doc.text(threat.category, 35, currentY);
      
      currentY += 6;
      doc.setFont("helvetica", "bold");
      doc.text("Assets:", 14, currentY);
      doc.setFont("helvetica", "normal");
      doc.text(threat.assets.join(", "), 35, currentY);

      currentY += 8;
      
      const descLines = doc.splitTextToSize(threat.description, 180);
      doc.text(descLines, 14, currentY);
      currentY += (descLines.length * 4) + 4;

      doc.setFont("helvetica", "bold");
      doc.text("Mitigation:", 14, currentY);
      currentY += 5;
      doc.setFont("helvetica", "normal");
      const mitLines = doc.splitTextToSize(threat.mitigation, 180);
      doc.text(mitLines, 14, currentY);
      currentY += (mitLines.length * 4) + 10;
      
      // Separator
      doc.setDrawColor(200, 200, 200);
      doc.line(14, currentY, 196, currentY);
      currentY += 10;
  });

  doc.save("MEASTRO_Threat_Report.pdf");
};