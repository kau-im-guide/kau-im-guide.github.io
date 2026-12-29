// Everything students read lives here.
// Course facts come from the MEDM601 course guide, 2026-2027.
// Lecture format: [id, name, questions in the bank, 1 if the guide says it is under review]. Never change an id: saved progress uses it.
// 0 questions means the lecture is in the guide but not in the question bank.
// Yield comes from the count: 30 or more is high, 15 to 29 medium, under 15 low.
const YIELD = q => !q ? 'n' : q >= 30 ? 'h' : q >= 15 ? 'm' : 'l';
const SYSTEMS = [
  { id: 'cardiology', name: 'Cardiology', color: '#ff4f93', lectures: [
    ['acs', 'Acute coronary syndrome', 57],
    ['chf', 'Heart failure and pulmonary edema', 29],
    ['valves', 'Valvular heart disease and endocarditis', 64],
    ['ecg', 'ECG and arrhythmia', 47],
    ['lipids', 'Dyslipidemia, aortic dissection and PAD', 17],
    ['htn', 'Hypertension and hypertensive emergency', 11],
    ['congenital', 'Congenital heart disease (ASD, VSD, PDA)', 5],
    ['pericardial', 'Pericardial and myocardial disease', 34],
    ['cbl-chest-pain', 'CBL: chest pain', 1],
    ['cbl-syncope', 'CBL: syncope', 2]] },
  { id: 'respiratory', name: 'Respiratory', color: '#3f9dff', lectures: [
    ['copd-asthma', 'COPD and asthma', 62],
    ['effusion-ptx', 'Pleural effusion and pneumothorax', 21],
    ['lung-cancer', 'Lung cancer', 12],
    ['ild', 'Interstitial lung disease', 15],
    ['pneumonia', 'Pneumonia and parapneumonic effusion', 19],
    ['tb', 'Tuberculosis', 21],
    ['ph-osa', 'Pulmonary hypertension, cor pulmonale and OSA', 6],
    ['pft-cxr', 'PFT and chest X-ray', 7],
    ['bronchiectasis', 'Bronchiectasis', 5],
    ['cbl-sob', 'CBL: shortness of breath', 1]] },
  { id: 'gi', name: 'GI', color: '#ffb12b', lectures: [
    ['gi-bleed', 'Gastrointestinal bleeding', 23],
    ['pud', 'Peptic ulcer disease', 9],
    ['gerd', 'GERD, dysphagia and esophageal cancer', 16],
    ['ibs', 'Dyspepsia and IBS', 6],
    ['ibd', 'Inflammatory bowel disease', 29],
    ['celiac', 'Celiac disease', 12],
    ['cirrhosis', 'Cirrhosis and HCC', 40],
    ['hepatitis', 'Viral and non-viral hepatitis', 27],
    ['gi-misc', 'GI miscellaneous', 18],
    ['cbl-jaundice', 'CBL: jaundice', 3],
    ['cbl-bowel', 'CBL: diarrhea and constipation', 7]] },
  { id: 'neurology', name: 'Neurology', color: '#b56cff', lectures: [
    ['epilepsy', 'Epilepsy', 32],
    ['headache', 'Headache', 30],
    ['stroke', 'Stroke and neurological emergencies', 75],
    ['ms', 'Multiple sclerosis', 10],
    ['parkinson', 'Parkinson disease and tremor', 4],
    ['mg', 'Neuromuscular disorders (MG)', 13],
    ['dementia', 'Delirium and dementia', 6],
    ['cns-infection', 'CNS infections', 18],
    ['neuro-misc', 'Neurology miscellaneous', 14],
    ['elderly-care', 'Acute care of the elderly', 0]] },
  { id: 'nephrology', name: 'Nephrology', color: '#ff7d3b', lectures: [
    ['electrolytes', 'Water, sodium and electrolytes', 23],
    ['aki', 'Acute kidney injury', 45],
    ['ckd', 'Chronic kidney disease', 39],
    ['glomerular', 'Glomerular disease', 45],
    ['uti', 'Urinary tract infection', 10],
    ['stones', 'Nephrolithiasis', 3],
    ['cbl-hematuria', 'CBL: hematuria', 2],
    ['cbl-edema', 'CBL: edema and anasarca', 2],
    ['cbl-acid-base', 'Acid-base disturbances', 7]] },
  { id: 'endocrinology', name: 'Endocrinology', color: '#f8e94e', lectures: [
    ['dm', 'Diabetes mellitus', 71],
    ['thyroid', 'Thyroid disorders', 54],
    ['calcium', 'Parathyroid and calcium disorders', 31],
    ['pituitary', 'Pituitary disorders', 31],
    ['adrenal', 'Adrenal disorders', 30],
    ['obesity', 'Obesity and metabolic syndrome', 5],
    ['di-siadh', 'DI and SIADH', 3]] },
  { id: 'rheumatology', name: 'Rheumatology', color: '#17dba8', lectures: [
    ['autoimmune-tests', 'Diagnostic tests for autoimmunity', 5],
    ['oa', 'Osteoarthritis and osteoporosis', 9],
    ['sle', 'SLE', 30],
    ['ra', 'Rheumatoid arthritis', 32],
    ['scleroderma', 'Scleroderma and myositis', 7],
    ['arthritis', 'Mono, poly and crystal arthritis', 40],
    ['vasculitis', 'Vasculitis', 19],
    ['cbl-seronegative', 'CBL: seronegative arthritis', 26]] },
  { id: 'infectious', name: 'Infectious disease', color: '#93e24c', lectures: [
    ['antimicrobials', 'Principles of antimicrobial therapy', 4],
    ['fuo', 'Fever of unknown origin (Brucella, malaria, dengue)', 16],
    ['hiv', 'HIV and opportunistic infections', 27],
    ['id-misc', 'ID miscellaneous', 5],
    ['amr', 'Approach to antimicrobial resistance', 0],
    ['bacteremia', 'Approach to bacteremia', 0]] },
  { id: 'immunology', name: 'Immunology', color: '#8486ff', lectures: [
    ['allergy', 'Approach to allergic diseases', 21],
    ['anaphylaxis', 'Anaphylaxis', 19],
    ['immuno-misc', 'Immunology miscellaneous', 24],
    ['food-drug-allergy', 'Food and drug allergies', 0, 1],
    ['immunodeficiency', 'Immunodeficiency', 0, 1]] },
  { id: 'hematology', name: 'Hematology', color: '#ff4b4b', lectures: [
    ['cbc', 'CBC interpretation and morphology', 23],
    ['bleeding', 'Bleeding disorders', 19],
    ['hemoglobinopathy', 'Hemoglobinopathies', 14],
    ['vte', 'Venous thromboembolism', 20],
    ['leukemia', 'Leukemia and lymphoma', 8]] },
  { id: 'oncology', name: 'Oncology', color: '#ffa6cf', lectures: [
    ['onc-emergencies', 'Oncological emergencies', 29],
    ['cancer-approach', 'Approach to the cancer patient', 1],
    ['onc-misc', 'Oncology miscellaneous', 14],
    ['palliative', 'Palliative and supportive care', 0],
    ['cancer-toxicity', 'Toxicities of cancer therapy', 0]] },
  { id: 'dermatology', name: 'Dermatology', color: '#e3bb95', lectures: [
    ['derm-intro', 'Introduction to dermatology', 2],
    ['derm', 'Dermatology, all topics', 17]] }
];

// Marks. [id, short name for the list, percent, page it opens ('' = its own reader page below), full name]
const MARKS = [
  ['mcq', 'MCQ and pop test', 30, '', 'Final MCQ and pop test'],
  ['osce', 'OSCE', 20, ''],
  ['cbd', 'CBD', 15, '', 'Case-based discussion'],
  ['mini-cex', 'Mini-CEX', 12, ''],
  ['short-case', 'Short case', 10, '#go-short'],
  ['rounds', 'Rounds', 8, '', 'Ward and consult rounds'],
  ['logbook', 'Logbook', 3, '#go-logbook'],
  ['attendance', 'Attendance', 2, '', 'Attendance and professionalism']];

// Everything below is built from the same three pieces:
//   facts: [number, what it is]
//   lists: [title, optional line under it, rows]
//   row:   [name, text, colour or '', link]   link '' = file not uploaded yet, no 4th value = plain row
const READ = {
  mcq: { intro: 'One written exam at the end, and a pop test that comes without warning.', facts: [['60', 'questions'], ['Week 7', 'after this, a pop test can come any day']], lists: [
    ['Know before you start', '', [
      ['There is no midterm', 'The pop test and the final are the only written marks you get.'],
      ['Keep up from week one', 'Nobody announces the pop test. So do not leave the lectures for later.'],
      ['Older years count too', 'Questions can come from anything you took in years one to five, or from the reference books, even when the guide does not list it.'],
      ['Do not book a flight', 'Exam dates can move, and you have to be around for the whole final examination week.']]],
    ['Where to start', '', [['Lecture tracker', 'Sorted by system, with how many questions each lecture has', '', '#go-tracker'], ['Study guide', 'Your weeks, the rules and the reference books', '', '#go-guide']]]] },
  osce: { intro: 'Five stations. The guide does not say what is in them, so prepare the skills it lists for the whole course.', facts: [['5', 'stations']], lists: [
    ['Skills on the list', 'These are the course outcomes from the guide.', [
      ['Take a history', 'Accurate, complete, and focused on the complaint.'],
      ['Examine a patient', 'Systematic when they ask for all of it, focused when they do not.'],
      ['Read results', 'Put the history, the examination and the investigations together.'],
      ['Give a differential', 'In order, using the right tests to sort it.'],
      ['Plan the management', 'Start with what matters most for this patient.'],
      ['Handle an emergency', 'A plan for the common medical ones.'],
      ['Talk to a patient', 'Explain and counsel clearly, spoken and written.']]],
    ['Practise with', '', [['Crash course', 'ECG, PFT, chest X-ray, acid-base, counselling and breaking bad news', '', '#go-crash'], ['Short case', 'Every examination the guide expects', '', '#go-short']]]] },
  cbd: { intro: 'You bring a real inpatient, present the case and defend your thinking.', facts: [['6', 'cases at least, each presented by you'], ['48 h', 'is the oldest a case can be'], ['1', 'of them can be neurology']], lists: [
    ['Make sure it counts', '', [
      ['Email the form before the session', 'Send it to the faculty member and to the course tutors at 6imkau@gmail.com. A form sent afterwards is not scored.'],
      ['Use a recent patient', 'If you saw the patient more than 48 hours before the session, the case is not scored.'],
      ['Present it yourself', 'Your group gets several sessions, but only the cases you present are yours.'],
      ['Pick the right department', 'One neurology case can go into your score. Dermatology and hematology cases cannot.']]],
    ['What a full score looks like', 'The form has five parts, from critical deficiency up to outstanding.', [
      ['History', 'Accurate, complete, focused and organized.'],
      ['Examination', 'Complete, guided by what you suspect, with every finding reported.'],
      ['Differential', 'All of it, and the most likely diagnosis named.'],
      ['Investigations', 'The full set of labs and imaging for this patient, and you understand them.'],
      ['Management', 'Complete, organized, in order of priority, and it follows how the patient is doing.']]]] },
  'mini-cex': { intro: 'Someone watches you with a real patient and scores what they see.', facts: [['2', 'for each student'], ['8', 'sessions for the whole group'], ['7 to 9', 'is the top band on every line']], lists: [
    ['Before you go', '', [['Split the sessions early', 'Your group shares eight. Agree on who takes which, so everyone finishes two before the deadline.']]],
    ['What they score', 'Each line goes from 1 to 9. Four to six is satisfactory.', [
      ['Interviewing', 'A history that is complete, focused and in order.'],
      ['Examination', 'Complete, guided by what you suspect, and reported accurately.'],
      ['Professionalism', 'Respect and empathy the whole time, with patients and staff.'],
      ['Clinical judgement', 'Decisions you can give reasons for.'],
      ['Counselling', 'Clear, complete and kind.'],
      ['Organization', 'Efficient, and in a sensible order.'],
      ['Overall competence', 'How the whole encounter came across.']]]] },
  rounds: { intro: 'Your presentation and participation on the inpatient and consult weeks.', facts: [['8:00', 'morning rounds start'], ['1 to 2', 'patients are yours to follow']], lists: [
    ['Inpatient week', 'CTU A, CTU B, CTU C, cardiology and nephrology.', [
      ['The week before', 'Go to the third floor and check the team schedule, so you know your attending and residents.'],
      ['Split up', 'Your group gets more than one team. Divide evenly, and do not all follow the same one.'],
      ['Take your patients', 'Agree with the team on one or two, and be ready to present them.'],
      ['Practise every kind', 'New admissions, progress updates and discharge summaries.'],
      ['Ask for feedback', 'You should get it from the attending at the end of the week.']]],
    ['Consult week', 'Pulmonology, endocrinology, infectious diseases, gastroenterology, rheumatology and oncology.', [
      ['The week before', 'Check the service roster, or ask the group that is there now.'],
      ['Work up the referral', 'Assess the patient, then discuss the differential, the investigations and the plan.']]],
    ['What they score', '', [
      ['History and examination', 'Focused, accurate, with the positives and negatives that matter.'],
      ['Clinical reasoning', 'A differential in order, and next steps you can explain.'],
      ['Presentation and follow-up', 'Short and organized. You know the new results before they ask.'],
      ['Reading', 'You look up what you did not know and use it.'],
      ['Honesty', 'You say so when you did not do something or do not know.'],
      ['Talking to patients', 'Clear, respectful, and you listen.'],
      ['Teamwork', 'You keep the team informed and take feedback.'],
      ['Organization', 'Tasks and results are tracked to the end.'],
      ['Speaking up for the patient', 'You notice what they need and tell someone.']]]] },
  attendance: { intro: 'Two marks, but missing too much can keep you out of the final.', facts: [['25%', 'absence limit for the whole rotation'], ['20%', 'absence limit in any one part'], ['72 h', 'to hand in an excuse']], lists: [
    ['The rules', '', [
      ['Stay under both limits', 'Go over without an approved excuse and you may not be allowed to sit the final. The 20% applies to CBL, CBD, inpatient, consult, neurology, dermatology and hematology, each on its own.'],
      ['Hand in an excuse', 'Within 72 hours of what you missed. Submit it on ERS and email the department at deptmedicinekau1@gmail.com.'],
      ['Be on time', 'The guide calls punctuality crucial, and it covers every activity.'],
      ['Follow the hospital rules', 'Dress code, infection control, and your hospital ID where people can see it.'],
      ['Keep it professional', 'Unprofessional conduct costs from 2% of the course mark up to being removed from the course.']]]] }
};

const CRASH = { intro: 'Six focused sessions on skills you will use on the wards and in the exams. Read the file before you go, because you are expected to take part.', lists: [['', '', [
  // The 4th value is the Google Drive link. Paste it between the quotes.
  ['ECG interpretation', 'Rhythm, ischemia and infarction, electrolyte changes', '#ff4f93', ''],
  ['PFT interpretation', 'Spirometry, and testing for reversibility', '#3f9dff', ''],
  ['Chest X-ray interpretation', 'When to ask for one and how to read it', '#4fe0ff', ''],
  ['Acid-base disturbances', 'Read the gas, then manage it', '#ff7d3b', ''],
  ['Breaking bad news', 'A structured way to do it, like SPIKES', '#ffa6cf', ''],
  ['Counselling', 'Explain clearly and check that they understood', '#17dba8', '']]]] };

const FILES = { intro: 'Things to download and keep.', lists: [['', '', [['Logbook', 'The form you get signed in clinics and procedures', '', '']]]] };

const SHORT = { intro: 'One patient, ten marks, and its own exam week near the end of the course.', facts: [['10', 'marks'], ['1', 'case']], lists: [
  ['Examinations to have ready', 'Every examination the guide says you should be able to do. Any of them could be your case.', [
    ['Cardiovascular', 'Both the complete and the focused examination', '#ff4f93'],
    ['Respiratory', 'Both the complete and the focused examination', '#3f9dff'],
    ['Abdomen', 'Organomegaly, masses and ascites', '#ffb12b'],
    ['Generalized edema', 'Heart, kidney, liver or nutrition', '#ff7d3b'],
    ['Cranial nerves', 'With sixth and seventh nerve palsy, and Horner syndrome', '#b56cff'],
    ['Limbs', 'Tone, power, deep tendon reflexes and sensation', '#b56cff'],
    ['Cerebellum and gait', 'Ataxia, and what kind of abnormal gait it is', '#b56cff'],
    ['Alertness and speech', 'Attention and language, and dysarthria from aphasia', '#b56cff'],
    ['Thyroid', 'With the signs of hyperthyroidism and Graves disease', '#f8e94e'],
    ['Diabetic foot', 'Pain, temperature, monofilament and vibration', '#f8e94e'],
    ['Cushing syndrome', 'The findings that matter in a patient who has it', '#f8e94e'],
    ['Hands', 'A focused, complete joint examination', '#17dba8'],
    ['Knee', 'A focused, complete joint examination', '#17dba8'],
    ['Spine and sacroiliac joints', 'Back pain and seronegative arthritis', '#17dba8'],
    ['Rheumatoid arthritis', 'The joints, and everything outside them', '#17dba8'],
    ['Lymph nodes', 'Part of examining anyone with suspected cancer', '#ffa6cf'],
    ['Skin', 'Name the primary and secondary lesions', '#e3bb95']]],
  ['What good looks like', 'The guide has no separate mark sheet for the short case. This is how it describes a top examination on the CBD and Mini-CEX forms.', [
    ['Do all of it', 'Complete, with proper technique.'],
    ['Know what you are looking for', 'Let what you suspect decide what you check.'],
    ['Report every finding', 'Accurately, including the normal ones that matter.'],
    ['Look after the patient', 'Respect and empathy from start to finish.']]]] };

const LOGBOOK = { intro: 'You fill it in as you go, by attending clinics and procedures and getting them documented.', facts: [['3', 'marks'], ['2', 'students at most in one clinic room']], lists: [
  ['In clinic', '', [
    ['Arrive at the start of the half-day', 'Introduce yourself to the doctor running the clinic.'],
    ['You do not need to contact them first', 'Unless you were told to. Just follow your group schedule.'],
    ['Get it documented', 'Every clinic you attend has to be recorded in the logbook.'],
    ['See who is in clinic', 'The whole week, by day and specialty', '', '#go-clinics']]],
  ['In the procedure area', '', [
    ['Go at the start of the half-day', 'Ask the team which patients and procedures they have that day.'],
    ['Write down what you saw', 'The guide wants the cases you observed, not only that you came.'],
    ['Other weeks count too', 'You can see some of these on the inpatient and neurology weeks.']]],
  ['The form', '', [['Logbook', 'Download it and print it', '', '']]]],
  procs: ['Cardiac catheterization', 'Echocardiography', 'Endoscopy', 'Manometry', 'FibroScan', 'Pulmonary function test', 'Bronchoscopy', 'Paracentesis', 'Thoracentesis', 'Arterial blood gas', 'Central line insertion', 'Lumbar puncture'] };

const GUIDE = { intro: 'MEDM601 runs for a whole semester and is shared by internal medicine, neurology, hematology and dermatology. Your group rotates through the weeks below, with lectures early in the morning on some days.', facts: [['22', 'credit hours'], ['1', 'semester']], lists: [
  ['Your weeks', '', [
    ['Internal medicine', 'CBD, CBL, crash courses, Mini-CEX, clinics and procedures', '#ff4f93'],
    ['Inpatient service', 'CTU A, B and C, cardiology, nephrology. Rounds at 8:00', '#ff7d3b'],
    ['Consult service', 'Pulmonology, endocrinology, ID, GI, rheumatology, oncology', '#f8e94e'],
    ['Neurology', 'The department sets its own objectives', '#b56cff'],
    ['Hematology', 'The department sets its own objectives', '#ff4b4b'],
    ['Dermatology', 'The department sets its own objectives', '#e3bb95'],
    ['Patient safety', 'A separate module that runs next to this one', '#8486ff'],
    ['Exams', 'A short case week, then the final examination week', '#17dba8']]],
  ['Rules that catch people', '', [
    ['Six CBDs, and the form goes first', 'Email it before the session, with a case from the last 48 hours.', '', '#open-cbd'],
    ['Two Mini-CEX before the deadline', 'Eight sessions for the whole group, so split them early.', '', '#open-mini-cex'],
    ['25% and 20%', 'The absence limits, for the rotation and for each part.', '', '#open-attendance'],
    ['The pop test', 'Any day after week 7, with no warning.', '', '#open-mcq'],
    ['Your hospital system account', 'If it does not work, get IT on the fourth floor to activate it at the start of the course.']]],
  ['Primary references', 'What the department names as the main books.', [
    ["Davidson's Principles and Practice of Medicine", 'The main textbook.'],
    ['Talley, Clinical Examination', 'For the bedside: short case, Mini-CEX and OSCE.'],
    ['Approach to Internal Medicine, David Hui', 'Short approaches to each problem.'],
    ['North American guidelines', 'By subspecialty, like the American College of Cardiology and the American Society of Hematology.']]],
  ['Secondary references', '', [["Kumar and Clark's Clinical Medicine", 'When you want a second explanation.'], ['UpToDate', 'When you need an answer about a real patient.']]],
  ['Extra', 'Free websites we like. These are not from the guide.', [
    ['Life in the Fast Lane', 'ECG library', '', 'https://litfl.com/ecg-library/'],
    ['Radiopaedia', 'Chest X-rays and CTs, normal ones too', '', 'https://radiopaedia.org'],
    ['Geeky Medics', 'OSCE and examination guides', '', 'https://geekymedics.com']]]],
  cbl: ['Chest pain', 'Palpitation', 'Shortness of breath', 'Chronic cough', 'Newly diagnosed diabetes', 'Thyroid disorders', 'Vasculitis', 'Seronegative arthritis', 'Hematuria', 'Cirrhosis complications', 'Jaundice', 'Dyspepsia and GI bleeding', 'Pulmonary and extrapulmonary TB', 'Altered mental status', 'Syncope', 'Heart murmur', 'Hemoptysis', 'Weight gain', 'Weight loss', 'Edema and anasarca', 'Nausea and vomiting', 'Diarrhea and constipation', 'Dysphagia', 'Polyarthropathy', 'Fever of unknown origin', 'Common infectious diseases'] };

// Clinic week, copied from the posted clinic board. [doctor, clinic, specialty, 1 if it was handwritten on the board]
const CATS = { // name, colour (the same colour as the matching system in the tracker)
  NEPH: ['Nephrology', '#ff7d3b'], CARDIO: ['Cardiology and lipids', '#ff4f93'], GI: ['GI and hepatology', '#ffb12b'], ENDO: ['Endocrinology', '#f8e94e'], RHEUM: ['Rheumatology', '#17dba8'], RESP: ['Respiratory and sleep', '#3f9dff'],
  ID: ['Infectious disease', '#93e24c'], ONC: ['Oncology', '#ffa6cf'], ALLERGY: ['Allergy and immunology', '#8486ff'], PSYCH: ['Psychiatry', '#b56cff'], WOMEN: ["Women's health", '#4fe0ff'], OTHER: ['Geriatric and bariatric', '#d8c4ad'] };
const WEEK = [
  { day: 'Sunday', am: [
    ['Dr. Fatmah Albeladi', 'Nephrology', 'NEPH'],
    ['Dr. Kamal Ghalayani', 'Heart Failure', 'CARDIO'],
    ['Dr. Ibrahim Balubaid', 'Gastroenterology Advanced Therapeutic Endoscopy', 'GI'],
    ['Dr. Yahya Habis', 'Respiratory and Asthma', 'RESP'],
    ['Dr. Hanin Bogari', 'Heart Failure', 'CARDIO'],
    ['Dr. Mohammed Bashaikh', 'Geriatric Medicine', 'OTHER'],
    ['Dr. Suhail Khoja', 'Nephrology', 'NEPH'],
    ['Dr. Waleed Alghamdi', 'Psychiatric', 'PSYCH'],
    ['Dr. Ali Alzahrani', 'Allergy and Immunology', 'ALLERGY']], pm: [
    ['Prof. Atlal Abusanad', 'Med-Oncology', 'ONC'],
    ['Dr. Waleed Alghamdi', 'Hepatology', 'GI'],
    ['Dr. Reham Kaki', 'Infectious Disease', 'ID'],
    ['Dr. Ibrahim Alrowethi', 'Nephrology', 'NEPH'],
    ['Dr. Zuhair Awan', 'Hyperlipidemia', 'CARDIO'],
    ['Dr. Mohammed Mousa', 'Gastroenterology and Hepatology', 'GI'],
    ['Dr. Faten Alzaben', 'Psychiatric', 'PSYCH'],
    ['Dr. Rakan Abulnaja', 'Oncology', 'ONC'],
    ['Dr. Najwan', 'Bariatric Medicine', 'OTHER']] },
  { day: 'Monday', am: [
    ['Dr. Sami Bahlas', 'Rheumatology', 'RHEUM'],
    ['Dr. Nouf Turki', 'Gastroenterology', 'GI'],
    ['Dr. Faris Alhejaili', 'Respiratory Sleep', 'RESP'],
    ['Dr. Amani Alhozaili', 'Endocrinology', 'ENDO'],
    ['Dr. Ibtisam Jali', 'Rheumatology', 'RHEUM'],
    ['Prof. Hind Fallatah', 'Hepatology', 'GI'],
    ['Dr. Samara Ahmed', 'Psychiatric', 'PSYCH'],
    ['Dr. Wail Alamoudi', 'Sleep Medicine', 'RESP'],
    ['Dr. Kawthar', 'Rheumatology', 'RHEUM', 1]], pm: [
    ['Dr. Mona Alfares', 'Infectious Disease', 'ID'],
    ['Dr. Abdullah Sakkat', 'Pulmonology', 'RESP'],
    ['Dr. Marwan Alhejaily', 'Med-Oncology', 'ONC'],
    ['Prof. Hanadi Alhozali', 'Nephrology', 'NEPH'],
    ['Dr. Khaled Alfares', 'Endocrinology', 'ENDO'],
    ['Dr. Ghada Ankawi', 'Nephrology', 'NEPH'],
    ['Dr. Shoroq Banjar', 'Allergy and Immunology', 'ALLERGY'],
    ['Dr. Ola Trarabzuni', 'Nephrology', 'NEPH']] },
  { day: 'Tuesday', am: [
    ['Dr. Suzan Attar', 'Rheumatology', 'RHEUM'],
    ['Dr. Rana Nablawi', 'Nephrology', 'NEPH'],
    ['Prof. Khalid Alshali', 'Endocrinology', 'ENDO'],
    ['Dr. Emad Aljahdali', 'Gastroenterology Advanced Endoscopy', 'GI'],
    ['Dr. Sulhi Alfakeh', 'Child and Adolescent Psychiatry', 'PSYCH'],
    ['Dr. Salha Alsulami', "Women's Health", 'WOMEN'],
    ['Dr. Nahed Qashqary', 'Med-Oncology', 'ONC']], pm: [
    ['Dr. Shadi Khayat', 'Med-Oncology', 'ONC'],
    ['Dr. A/R Azab, Dr. Amani, Dr. Shaza', 'Thyroid Cancer Clinic Service', 'ONC'],
    ['Dr. Ragdah Arif', 'Respiratory and Pulmonary Hypertension', 'RESP'],
    ['Dr. Ahmed Alshareef', 'Psychiatry', 'PSYCH'],
    ['Dr. Mahmoud Mosli', 'Inflammatory Bowel Disease', 'GI'],
    ['Dr. Husam Malibary', 'Allergy and Immunology', 'ALLERGY'],
    ['Dr. Majed Alsahafi', 'Gastroenterology', 'GI']] },
  { day: 'Wednesday', am: [
    ['Dr. Mariem Mukhtar', 'Inflammatory Bowel Disease', 'GI'],
    ['Dr. Kholoud Al Ghamri', 'Obstetric Medicine and Gestational Diabetic', 'WOMEN'],
    ['Dr. Huda Alyahyawi', 'Psychiatric', 'PSYCH'],
    ['Dr. Yassir Bawazir', 'Rheumatology', 'RHEUM'],
    ['Dr. Shaza Samarghandy', 'Endocrinology and Metabolism', 'ENDO'],
    ['Dr. Maliha Alghamdi', 'Endocrinology', 'ENDO'],
    ['Dr. Mohammed Attiyah', 'Rheumatology', 'RHEUM'],
    ['Dr. Bayan Alahmadi', 'Infectious Disease', 'ID']], pm: [
    ['Dr. Sarah Alghamdi', 'Gastroenterology and Advanced Therapeutic', 'GI'],
    ['Hani Jawa', 'Gastroenterology and Nutrition', 'GI'],
    ['Dr. Ramzi Almohammadi', 'Interventional Cardiology', 'CARDIO'],
    ['Dr. Wid Kattan', "Women's Mental Health", 'WOMEN'],
    ['Prof. Hala Mosli', 'Endocrinology', 'ENDO'],
    ['Dr. Haifa Alnahdi', 'Endocrinology-Pituitary Disease', 'ENDO'],
    ['Dr. Rahmah Alsulami', 'Pulmonology', 'RESP'],
    ['Dr. Amenah Alghamdi', 'Infectious Disease', 'ID', 1]] },
  { day: 'Thursday', am: [
    ['Dr. Roaa Alsolimani', 'Rheumatology', 'RHEUM'],
    ['Dr. Abdulrahman Azab', 'Endocrinology and Metabolism', 'ENDO'],
    ['Dr. Nisreen Bajnaid', 'Infectious Disease', 'ID'],
    ['Dr. Elaf Abudawood', 'Endocrinology', 'ENDO'],
    ['Dr. Shahad Abualhamael', 'Adult Endocrinology', 'ENDO'],
    ['Dr. Salem Agabawi', 'Infectious Disease', 'ID']], pm: [
    ['Dr. Maha Al-Alawi', 'Infectious Disease', 'ID'],
    ['Dr. Abdullah Kashgary', 'Nephrology', 'NEPH']] }
];
