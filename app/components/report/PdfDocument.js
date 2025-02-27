"use client";
import React, { useEffect, useState } from "react";
import {
  Document, // from react-pdf
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  PDFDownloadLink,
  pdf,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  section: {
    marginBottom: 10,
  },
  table: {
    display: "flex",
    width: "100%",
    border: "1px solid #000",
    marginTop: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
  },
  tableCell: {
    flex: 1,
    padding: 5,
    borderRight: "1px solid #000",
    textAlign: "center",
  },
  tableHeaderCell: {
    fontWeight: "bold",
  },
  commentSection: {
    marginTop: 20,
  },
  commentBox: {
    borderWidth: 1,
    borderColor: "black",
    borderStyle: "solid",
    padding: 10,
    minHeight: 100,
    width: "100%",
  },
  footer: {
    marginTop: 30,
    textAlign: "right",
    fontWeight: "bold",
  },
});

export default function MyPdfDocument({ data, tutorName }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* === Header === */}
        <View style={styles.header}>
          {data.logo && (
            <Image
              src={data.logo}
              style={{ height: 50, width: 50, marginBottom: 10 }}
              alt="School Logo"
            />
          )}
          <Text style={styles.title}>MUSIC INSTRUMENT TUITION REPORT</Text>
          <View style={styles.section}>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Name:</Text>{" "}
              {data.studentName}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Class:</Text>{" "}
              {data.tutorGroup}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Year:</Text> 2023/2024
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Instrument:</Text>{" "}
              {data.instrument}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Term:</Text> 1
            </Text>
          </View>
        </View>
        {/* === Table of Ratings === */}
        <View style={styles.table}>
          {/* === Header Row === */}
          <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
            {/* Column 1: Category Label */}
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Attitudes and Approaches to Learning
            </Text>
            {/* Column 2: Exceeding */}
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Exceeding
            </Text>
            {/* Column 3: Meeting */}
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Meeting
            </Text>
            {/* Column 4: Approaching */}
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Approaching
            </Text>
            {/* Column 5: Below */}
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Below
            </Text>
          </View>

          {/* === Body Rows === */}
          {[
            { key: "punctuality", label: "Punctuality and Attendance" },
            {
              key: "careOfInstrument",
              label: "Care and Maintenance of Instrument",
            },
            { key: "practiceFrequency", label: "Frequency of Practice" },
            { key: "pitchAccuracy", label: "Accuracy" },
            { key: "rhythm", label: "Sense of Rhythm" },
            { key: "performance", label: "Performance" },
            { key: "creativePotential", label: "Creative Potential" },
          ].map((cat) => {
            const choice = data[cat.key]; // e.g. "Exceeding", "Meeting", etc.
            return (
              <View key={cat.key} style={styles.tableRow}>
                {/* Column 1: Category label */}
                <Text style={styles.tableCell}>{cat.label}</Text>
                {/* Column 2: Exceeding check if user chose "Exceeding" */}
                <Text style={styles.tableCell}>
                  {choice === "Exceeding" ? "X" : ""}
                </Text>
                {/* Column 3: Meeting */}
                <Text style={styles.tableCell}>
                  {choice === "Meeting" ? "X" : ""}
                </Text>
                {/* Column 4: Approaching */}
                <Text style={styles.tableCell}>
                  {choice === "Approaching" ? "X" : ""}
                </Text>
                {/* Column 5: Below */}
                <Text style={styles.tableCell}>
                  {choice === "Below" ? "X" : ""}
                </Text>
              </View>
            );
          })}
        </View>
        {/* === Tutor's Comments === */}
        <View style={styles.commentSection}>
          <Text style={{ fontWeight: "bold" }}>Tutor's Comment:</Text>
          <View style={styles.commentBox}>
            <Text>{data.tutorComment}</Text>
          </View>
        </View>
        {/* === Footer === */}
        <View style={styles.footer}>
          <Text>Tutor: {tutorName || "N/A"}</Text>
        </View>
      </Page>
    </Document>
  );
}
