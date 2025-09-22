import { Building, Table, Languages, FileText } from "lucide-react"

export const BILINGUAL_DOCUMENTS = [
  {
    id: "doc-001",
    title: "CMRS_Urgent_Directive_PSD_Audit_2025-004.pdf",
    title_ml: "സിഎംആർഎസ് അടിയന്തര നിർദ്ദേശം - പിഎസ്ഡി ഓഡിറ്റ്",
    summary: `<ul><li><strong>Mandate:</strong> Conduct immediate audit of all Traction Power Sub-station (TSS) cooling systems.</li><li><strong>Action:</strong> Perform thermal imaging tests on transformers by deadline.</li></ul>`,
    summary_ml: `<ul><li><strong>നിർദ്ദേശം:</strong> എല്ലാ ട്രാക്ഷൻ പവർ സബ്-സ്റ്റേഷൻ (ടിഎസ്എസ്) കൂളിംഗ് സിസ്റ്റങ്ങളിലും അടിയന്തര ഓഡിറ്റ് നടത്തുക.</li><li><strong>പ്രവർത്തനം:</strong> സമയപരിധിക്കുള്ളിൽ ട്രാൻസ്ഫോർമറുകളിൽ തെർമൽ ഇമേജിംഗ് ടെസ്റ്റുകൾ നടത്തുക.</li></ul>`,
    language: "english",
    tags: ["Safety", "Urgent", "CMRS", "Engineering"],
    date: "2025-09-20T11:00:00Z",
    actionRequired: true,
    deadline: "2025-09-30T23:59:59Z",
    format: "Well-formatted Digital PDF",
    formatIcon: Building,
    entities: {
      "Ref Number": "CMRS/SC/KMRL/2025/004",
      Deadline: "2025-09-30",
      Authority: "CMRS",
    },
  },
  {
    id: "doc-002",
    title: "Invoice_INV-2025-9821_InfraSolutions.pdf",
    title_ml: "ഇൻവോയ്സ്_INV-2025-9821_ഇൻഫ്രാസൊല്യൂഷൻസ്.pdf",
    summary: `<ul><li><strong>Vendor:</strong> InfraSolutions Pvt. Ltd.</li><li><strong>Total Amount:</strong> ₹3,92,940.00</li><li><strong>Action:</strong> Process payment by due date.</li></ul>`,
    summary_ml: `<ul><li><strong>വെണ്ടർ:</strong> ഇൻഫ്രാസൊല്യൂഷൻസ് പ്രൈവറ്റ് ലിമിറ്റഡ്.</li><li><strong>ആകെ തുക:</strong> ₹3,92,940.00</li><li><strong>പ്രവർത്തനം:</strong> നിശ്ചിത തീയതിക്കുള്ളിൽ പണമടയ്ക്കുക.</li></ul>`,
    language: "english",
    tags: ["Finance", "Invoice", "Vendor"],
    date: "2025-09-19T14:30:00Z",
    actionRequired: true,
    deadline: "2025-10-19T23:59:59Z",
    format: "Digital PDF with Table",
    formatIcon: Table,
    entities: {
      "Invoice Number": "INV-2025-9821",
      Vendor: "InfraSolutions Pvt. Ltd.",
      "Total Amount": "₹3,92,940.00",
    },
  },
  {
    id: "doc-006",
    title: "PublicNotice_Service_Disruption_Malayalam.pdf",
    title_en: "Public Notice: Service Disruption (Malayalam)",
    summary: `<ul><li><strong>ചുരുക്കം:</strong> അടിയന്തര അറ്റകുറ്റപ്പണികൾക്കായി, 2025 സെപ്റ്റംബർ 23, ചൊവ്വാഴ്ച രാത്രി 10 മണിക്ക് ശേഷം ആലുവയ്ക്കും പുളിഞ്ചോടിനും ഇടയിലുള്ള മെട്രോ സർവീസുകൾ നിർത്തിവെക്കുന്നതാണ്.</li></ul>`,
    summary_en: `<ul><li><strong>Summary:</strong> For urgent maintenance, metro services between Aluva and Pulinchodu will be suspended after 10:00 PM on Tuesday, 23-Sep-2025.</li></ul>`,
    language: "malayalam",
    tags: ["Operations", "Public", "Bilingual"],
    date: "2025-09-21T12:00:00Z",
    actionRequired: false,
    deadline: null,
    format: "Digital PDF",
    formatIcon: Languages,
    entities: {
      വിഷയം: "സർവീസ് ക്രമീകരണം",
      തീയതി: "23-09-2025",
      സ്ഥലം: "ആലുവ - പുളിഞ്ചോട്",
    },
  },
  {
    id: "doc-005",
    title: "TechReport_Bogie_Vibration_Train14.pdf",
    title_ml: "ടെക് റിപ്പോർട്ട്_ബോഗി വൈബ്രേഷൻ_ട്രെയിൻ 14.pdf",
    summary: `<ul><li><strong>Asset:</strong> Trainset 14, Bogie 2.</li><li><strong>Issue:</strong> High-frequency vibrations due to bearing wear.</li><li><strong>Action:</strong> Immediate replacement of axle box bearing required.</li></ul>`,
    summary_ml: `<ul><li><strong>അസറ്റ്:</strong> ട്രെയിൻസെറ്റ് 14, ബോഗി 2.</li><li><strong>പ്രശ്നം:</strong> ബെയറിംഗ് തകരാർ കാരണം ഉയർന്ന ഫ്രീക്വൻസി വൈബ്രേഷനുകൾ.</li><li><strong>പ്രവർത്തനം:</strong> ആക്സിൽ ബോക്സ് ബെയറിംഗ് ഉടൻ മാറ്റേണ്ടതുണ്ട്.</li></ul>`,
    language: "english",
    tags: ["Maintenance", "Engineering", "Report", "Urgent"],
    date: "2025-09-18T16:00:00Z",
    actionRequired: true,
    deadline: "2025-09-23T23:59:59Z",
    format: "Well-formatted Digital PDF",
    formatIcon: Building,
    entities: {
      "Report ID": "T-REP/RS/2025/B-089",
      "Trainset No": "14",
      Deadline: "23-Sep-2025",
    },
  },
]

export const fakeAIProcessor = (file: File) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const fname = file.name.toLowerCase()
      const isMalayalam = /[\u0D00-\u0D7F]/.test(file.name) || fname.includes("malayalam")
      const newDoc = {
        id: `doc-${Date.now()}`,
        title: file.name,
        summary: `<ul><li>This is a simulated AI summary for the uploaded file.</li></ul>`,
        tags: ["New Upload", "Internal"],
        date: new Date().toISOString(),
        actionRequired: true,
        deadline: null,
        format: "Digital Upload",
        formatIcon: FileText,
        entities: {
          "File Name": file.name,
          "File Size": `${(file.size / 1024).toFixed(1)} KB`,
        },
        language: isMalayalam ? "malayalam" : "english",
      }

      if (isMalayalam) {
        newDoc.tags.push("Bilingual")
        // @ts-ignore
        newDoc.title_en = `${file.name} (Translated)`
        newDoc.summary = `<ul><li>അപ്‌ലോഡ് ചെയ്ത ഫയലിനായി സിമുലേറ്റഡ് AI തയ്യാറാക്കിയ സംഗ്രഹം.</li></ul>`
        // @ts-ignore
        newDoc.summary_en = `<ul><li>Simulated AI summary for the uploaded file.</li></ul>`
      } else {
        // @ts-ignore
        newDoc.title_ml = `${file.name} (വിവർത്തനം)`
        // @ts-ignore
        newDoc.summary_ml = `<ul><li>അപ്‌ലോഡ് ചെയ്ത ഫയലിനായി സിമുലേറ്റഡ് AI തയ്യാറാക്കിയ സംഗ്രഹം.</li></ul>`
      }

      if (fname.includes("urgent")) {
        newDoc.tags.push("Urgent")
        newDoc.deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
      }
      if (fname.includes("invoice")) newDoc.tags.push("Finance")
      resolve(newDoc)
    }, 2500)
  })
}
