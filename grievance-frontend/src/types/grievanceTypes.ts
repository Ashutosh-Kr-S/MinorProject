export type GrievanceCategory = {
  category: string; // e.g., "Academic"
  subcategories: {
    name: string; // e.g., "Examination"
    subjects: string[];
  }[];
};

export const grievanceCategories: GrievanceCategory[] = [
  {
    category: "Administrative",
    subcategories: [
      {
        name: "Documentation & Records",
        subjects: [
          "Delay in issuing certificates, ID cards, or transcripts",
          "Errors in personal records or marksheets",
          "Request for Bonafide Certificate for Opening Bank Account, etc",
          "NOC application"
        ]
      },
      {
        name: "Finance & Fees",
        subjects: [
          "Fee discrepancy or overcharging",
          "Fee/Late payment issues/Fine",
          "Refund issues (admission cancellation, hostel deposit, etc.)",
          "Permission for Registration with Pending Dues"
        ]
      },
      {
        name: "Infrastructure & Facilities",
        subjects: [
          "Poor classroom or hostel conditions",
          "Non-functional washrooms, electricity, or ACs",
          "Mess food quality or hygiene issues",
          "Hostel Req."
        ]
      },
      {
        name: "Administrative Staff Conduct",
        subjects: [
          "Rude or uncooperative behavior from office staff",
          "Delays due to negligence or inefficiency"
        ]
      },
      {
        name: "University Communication",
        subjects: [
          "Issue with information in University Brochure",
          "Issue with information in University Website"
        ]
      }
    ]
  },
  {
    category: "Academic",
    subcategories: [
      {
        name: "Faculty Conduct",
        subjects: [
          "Partiality, discrimination, or harassment",
          "Inappropriate behavior or communication"
        ]
      },
      {
        name: "Teaching & Curriculum",
        subjects: [
          "Incomplete syllabus coverage",
          "Lack of teaching quality",
          "Unapproved changes in syllabus or subject allocation",
          "Change of Course/Program (incorrect name)",
          "Withdrawal of admission (NEP)"
        ]
      },
      {
        name: "Attendance & Marks",
        subjects: [
          "Denied attendance despite valid reason",
          "Unfair internal marks allocation",
          "Lack of transparency in assessment",
          "Attendance of students"
        ]
      },
      {
        name: "Academic Opportunities",
        subjects: [
          "Denied access to labs, research, or academic projects",
          "Issues in course registration or elective allocation",
          "Labs related issues",
          "Library related issues"
        ]
      },
      {
        name: "PhD Related",
        subjects: [
          "Delay in PhD thesis evaluation",
          "PhD Scholarship/Fellowship Issues"
        ]
      },
      {
        name: "Certification & Academic Records",
        subjects: [
          "Request to provide provisional Degree Certificate within 30 days (After Completion of the Course)",
          "Request for Transcripts, Grade Card and Degree",
          "Discrepancy in Certificates/Correction in Certificates"
        ]
      }
    ]
  },
  {
    category: "Non-Academic",
    subcategories: [
      {
        name: "Student Welfare & Mental Health",
        subjects: [
          "Unavailability of counselling support",
          "Ignored requests for mental health leave"
        ]
      },
      {
        name: "Safety & Harassment",
        subjects: [
          "Ragging",
          "Bullying or sexual harassment",
          "Caste, religion, or gender-based discrimination",
          "Harassment and victimization of students including sexual harassment"
        ]
      },
      {
        name: "Extracurricular Activities",
        subjects: [
          "Biased selection in clubs or events",
          "Funds not allocated properly for student events",
          "Student welfare and sports & cultural events related"
        ]
      },
      {
        name: "Support Services",
        subjects: [
          "Problems in medical facilities, transport, or canteen",
          "Lack of support for students with disabilities",
          "Bus Pass"
        ]
      }
    ]
  },
  {
    category: "Exam-related",
    subcategories: [
      {
        name: "Exam Eligibility & Process",
        subjects: [
          "Ineligibility despite meeting criteria",
          "Non-receipt of hall ticket or roll number",
          "Admit card related issue"
        ]
      },
      {
        name: "Evaluation & Results",
        subjects: [
          "Marking errors or delayed results",
          "Biased or incomplete evaluation",
          "Delay in conduct of examination or declaration of results",
          "Back Paper result issue"
        ]
      },
      {
        name: "Revaluation/Rechecking",
        subjects: [
          "Delay in revaluation process",
          "Revaluation practice",
          "Revaluation results not updated"
        ]
      },
      {
        name: "Exam Misconduct",
        subjects: [
          "Unfair treatment during exam",
          "Wrongful accusations of cheating"
        ]
      }
    ]
  }
];