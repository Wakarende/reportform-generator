"use client";
import React from "react";
import {
  Document as DocxDocument,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  ImageRun,
  AlignmentType,
  WidthType,
  BorderStyle,
} from "docx";

async function fetchImageAsBase64(url) {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  // Convert bytes to base64
  const base64 = btoa(
    new Uint8Array(arrayBuffer).reduce(
      (data, byte) => data + String.fromCharCode(byte),
      ""
    )
  );
  return base64;
}

export async function generateDocxBlob(reportData) {
  // 1. If there's a logo URL, fetch & convert to base64
  let base64Logo = null;
  if (reportData.logo) {
    try {
      if (reportData.logo.startsWith("data:")) {
        base64Logo = reportData.logo.split(",")[1];
      } else {
        base64Logo = await fetchImageAsBase64(reportData.logo);
      }
    } catch (err) {
      console.warn("Failed to fetch logo:", err);
      base64Logo = null;
    }
  }

  // 2. Build an ImageRun paragraph if we have a base64 logo
  let logoParagraph = new Paragraph({});
  if (base64Logo) {
    logoParagraph = new Paragraph({
      children: [
        new ImageRun({
          data: Buffer.from(base64Logo, "base64"),
          transformation: {
            width: 80, // Adjust size as you like
            height: 80,
          },
        }),
      ],
      alignment: AlignmentType.LEFT,
    });
  }

  const achievementMapping = [
    { key: "punctuality", label: "Punctuality and Attendance" },
    { key: "careOfInstrument", label: "Care and Maintenance of Instrument" },
    { key: "practiceFrequency", label: "Frequency of Practice" },
    { key: "pitchAccuracy", label: "Accuracy" },
    { key: "rhythm", label: "Sense of Rhythm" },
    { key: "performance", label: "Performance" },
    { key: "creativePotential", label: "Creative Potential" },
  ];

  // 3. Build the table rows for your rating categories

  const ratingTableRows = [
    // Header row with 5 columns
    new TableRow({
      children: [
        new TableCell({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: "Attitudes & Approaches to Learning",
                  bold: true,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          alignment: AlignmentType.CENTER,
          children: [new Paragraph("Exceeding")],
        }),
        new TableCell({
          alignment: AlignmentType.CENTER,
          children: [new Paragraph("Meeting")],
        }),
        new TableCell({
          alignment: AlignmentType.CENTER,
          children: [new Paragraph("Approaching")],
        }),
        new TableCell({
          alignment: AlignmentType.CENTER,
          children: [new Paragraph("Below")],
        }),
      ],
    }),
  ];

  // Loop over the categories and check which rating user selected
  achievementMapping.forEach((cat) => {
    const userChoice = reportData[cat.key]; // e.g. "Exceeding", "Meeting", etc.

    ratingTableRows.push(
      new TableRow({
        children: [
          // Column 1: Category label
          new TableCell({
            children: [new Paragraph(cat.label)],
          }),
          // Column 2: Exceeding
          new TableCell({
            children: [new Paragraph(userChoice === "Exceeding" ? "✓" : "")],
          }),
          // Column 3: Meeting
          new TableCell({
            children: [new Paragraph(userChoice === "Meeting" ? "✓" : "")],
          }),
          // Column 4: Approaching
          new TableCell({
            children: [new Paragraph(userChoice === "Approaching" ? "✓" : "")],
          }),
          // Column 5: Below
          new TableCell({
            children: [new Paragraph(userChoice === "Below" ? "✓" : "")],
          }),
        ],
      })
    );
  });

  // 4. Construct the doc with your sections, paragraphs, table, etc.
  const doc = new DocxDocument({
    sections: [
      {
        properties: {},
        children: [
          logoParagraph,
          new Paragraph({
            children: [
              new TextRun({
                text: "MUSIC INSTRUMENT TUITION REPORT",
                bold: true,
                size: 28,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Paragraph({
            children: [
              new TextRun({ text: "Name: ", bold: true }),
              new TextRun(reportData.studentName || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Class: ", bold: true }),
              new TextRun(reportData.tutorGroup || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Year: ", bold: true }),
              new TextRun("2023/2024"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Instrument: ", bold: true }),
              new TextRun(reportData.instrument || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Term: ", bold: true }),
              new TextRun("1"),
            ],
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: ratingTableRows,
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Paragraph({
            children: [new TextRun({ text: "Tutor's Comment: ", bold: true })],
          }),

          new Paragraph({
            border: {
              top: {
                color: "000000",
                space: 100,
                style: BorderStyle.SINGLE,
              },
              bottom: {
                color: "000000",
                space: 100,
                style: BorderStyle.SINGLE,
              },
              left: {
                color: "000000",
                space: 100,
                style: BorderStyle.SINGLE,
              },
              right: {
                color: "000000",
                space: 100,
                style: BorderStyle.SINGLE,
              },
            },
            spacing: { before: 100, after: 100 },
            children: [new TextRun(reportData.tutorComment || "N/A")],
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Paragraph({
            children: [
              new TextRun({
                text: `Tutor: ${reportData.tutorName || "N/A"}`,
                bold: true,
              }),
            ],
            alignment: AlignmentType.RIGHT,
          }),
        ],
      },
    ],
  });

  // 5. Convert the doc to a Blob
  const docxBlob = await Packer.toBlob(doc);
  return docxBlob;
}
