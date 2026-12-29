// Source: KYAU CSE Class Routine, Summer-2026, v1.5 (updated 08/07/2026, effective 09/07/2026)
// Row format: day | batch | slot+span | course code | room | teachers (comma) | lab group
// Slots: 0=08:30 1=09:50 2=11:10 3=12:30 4=01:50 5=03:10. Batch "22A"/"22B" = CSE 22 Section A/B.
// Everything here can be edited from the Admin panel after seeding.

export const BATCHES = [
  { code: 'CSE 15', semester: '4.2', sections: [], order: 1 },
  { code: 'CSE 16', semester: '4.1', sections: [], order: 2 },
  { code: 'CSE 17', semester: '3.2', sections: [], order: 3 },
  { code: 'CSE 18', semester: '3.1', sections: [], order: 4 },
  { code: 'CSE 19', semester: '2.2', sections: [], order: 5 },
  { code: 'CSE 20', semester: '2.1', sections: [], order: 6 },
  { code: 'CSE 21', semester: '1.2', sections: [], order: 7 },
  { code: 'CSE 22', semester: '1.1', sections: ['SA', 'SB'], order: 8 },
];

export const TEACHERS = [
  ['JMS', 'F M Javed Mehedi Shamrat', 'CSE', 'Assistant Professor & Head'],
  ['EH', 'Esraq Humayun', 'CSE', 'Lecturer'],
  ['RA', 'Rokeya Akter', 'CSE', 'Lecturer & PC'],
  ['AR', 'Abu Raihan', 'CSE', 'Lecturer'],
  ['MRK', 'Md. Rahat Khan', 'CSE', 'Lecturer'],
  ['IZR', 'Ishrat Zahan Raka', 'CSE', 'Lecturer'],
  ['MAR', 'Mohammad Abdur Razzak', 'CSE', 'Lecturer'],
  ['MHR', 'Md. Hasibur Rahman', 'CSE', 'Lecturer'],
  ['IHT', 'Iftekhar Hossain Tushar', 'CSE', 'Lecturer'],
  ['SAH', 'Md Sadi Al Huda', 'CSE', 'Lecturer'],
  ['MAA', 'Mst. Anika Amzad', 'CSE', 'Lecturer'],
  ['MMH', 'Md. Manik Hussain', 'CSE', 'Lecturer'],
  ['MMA', 'Md. Mohidul Alam', 'CSE', 'Lecturer'],
  ['EK', 'Esrath Kanon', 'CSE', 'Lecturer'],
  ['RI', 'Md. Roni Islam', 'EEE', ''],
  ['MJH', 'Md. Jubayer Hossain', 'DBA', ''],
  ['MMR', 'Md. Matiur Rahman', 'MP', ''],
  ['SSR', 'Subrota Sarker Rabin', 'MTE', ''],
  ['MEH', 'Md. Enamul Haque', 'IS', ''],
  ['INY', 'M. M. Iftekhairun Nisa', 'ENG', ''],
  ['MKH', 'Md. Kamrul Hasan', 'DBA', ''],
  ['MAH', 'Md. Ajmol Hossain', 'ICT', ''],
  ['AS', 'Abdullah Saikat', 'EEE', ''],
].map(([initial, name, department, designation]) => ({ initial, name, department, designation }));

// Titles are only printed on the routine for these; add the rest from the admin panel.
export const COURSES = [
  ['0714-2110', 'Engineering Drawing Lab'],
  ['0311-2111', 'Accounting and Information System'],
  ['0311-1209', 'Economics'],
  ['0232-1111', 'Communicative English'],
  ['0223-1113', 'Introduction to Ethics'],
  ['0533-1105', 'Physics'],
  ['0542-2201', 'Probability and Statistics'],
].map(([code, title]) => ({ code, title }));

export const EVENTS = [
  ['Tuesday', 0, 1, 'Departmental Meeting'],
  ['Tuesday', 1, 1, '1st Makeup Classes'],
  ['Tuesday', 2, 1, '2nd Makeup Classes'],
  ['Tuesday', 3, 1, '3rd Makeup Classes'],
  ['Tuesday', 4, 2, 'IQAC & Club Activities'],
].map(([day, slot, span, title]) => ({ day, slot, span, title }));

const RAW = `
S|15|2+2|0613-4206|306|EH
S|15|4+1|0613-4207|305|JMS
S|15|5+1|0613-4201|304|AR
S|16|0+1|0612-4107|303|SAH
S|16|1+1|0613-4105|228|RI
S|16|2+1|0613-4106|307|RI|L2
S|16|2+1|0613-4110|308|JMS|L1
S|16|3+1|0611-4104|307|MHR|L1
S|17|0+1|0612-3201|304|IHT
S|17|1+1|0612-3209|303|MAR
S|17|3+1|0613-3204|308|SAH
S|17|4+1|0612-3210|306|MAR
S|17|5+1|0613-3203|303|SAH
S|18|1+1|0613-3111|304|IZR
S|18|2+1|0613-3105|303|MAA
S|18|4+1|0613-3103|304|IHT
S|18|5+1|0613-3108|306|MRK|L2
S|18|5+1|0613-3104|308|IHT|L1
S|19|0+2|0613-2204|307|EK|L2
S|19|2+1|0542-2201|216-Ac|MAH
S|19|3+1|0613-2201|303|RA
S|19|4+1|0613-2208|307|IZR|L1
S|19|5+1|0613-2208|307|IZR|L2
S|20|1+1|0714-2103|302|MRK
S|20|2+1|0541-2107|304|MMH
S|20|3+1|0613-2105|305|MMA
S|21|0+1|0714-1204|308|IZR|L1
S|21|1+1|0613-1205|305|RA
S|21|2+1|0613-1201|305|MHR
S|22A|0+1|0613-1109|305|MHR
S|22A|2+1|0223-1113|501|MEH
S|22A|3+1|0613-1103|304|MRK
S|22B|0+2|0613-1104|306|MMA|L1
S|22B|2+1|0223-1113|501|MEH
S|22B|4+1|0541-1107|303|MMH
S|22B|5+1|0613-1109|305|EK
M|15|1+1|0613-4208|308|JMS
M|15|2+1|0612-4203|304|EH
M|15|4+1|0613-4207|305|JMS
M|15|5+1|0613-4205|303|EH
M|16|0+1|0613-4110|306|SAH|L2
M|16|0+1|0619-4102|307|AR|L1
M|16|1+1|0613-4106|307|RI|L1
M|16|1+1|0611-4104|306|MHR|L2
M|16|2+1|0619-4101|302|EK
M|16|3+1|0613-4109|303|SAH
M|17|0+1|0612-3201|304|IHT
M|17|1+1|0613-3205|303|MMA
M|17|2+1|0613-3206|306|MMA
M|17|4+1|0612-3207|304|EH
M|17|5+1|0612-3209|302|MAR
M|18|0+1|0613-3109|303|MAA
M|18|1+1|0613-3107|305|MRK
M|18|2+1|0613-3103|303|IHT
M|18|4+1|0613-3101|302|MAR
M|19|0+1|0541-2201|302|MMH
M|19|1+1|0613-2201|302|RA
M|19|2+1|0613-2207|305|IZR
M|19|4+1|0613-2203|303|IHT
M|20|2+1|0311-2111|217-Ac|MJH
M|20|3+1|0613-2101|305|EK
M|20|4+2|0714-2110|306|SSR
M|21|0+1|0311-1209|228|MKH
M|21|1+1|0714-1203|304|IZR
M|21|2+2|0613-1206|307|RA|L1
M|21|2+2|0613-1202|308|MHR|L2
M|22A|0+1|0232-1111|305|INY
M|22A|1+1|0533-1105|216-Ad|MMR
M|22A|2+1|0541-1107|218-Ac|MMH
M|22A|4+2|0613-1104|307|MRK|L1
M|22A|4+2|0611-1102|308|AR|L2
M|22B|0+1|0613-1103|308|MMA
M|22B|2+1|0533-1105|216-Ad|MMR
M|22B|3+2|0611-1102|425|MAA|L1
M|22B|5+1|0232-1111|305|INY
W|15|2+1|0612-4203|304|EH
W|15|3+1|0613-4201|305|AR
W|15|4+1|0613-4202|307|AR
W|15|5+1|0613-4205|304|EH
W|16|0+1|0612-4107|303|SAH
W|16|1+1|0613-4105|228|RI
W|16|2+1|0611-4103|302|EK
W|17|0+2|0613-3299|306|AR
W|17|2+1|0613-3203|303|SAH
W|17|4+1|0612-3207|303|EH
W|17|5+1|0612-3202|307|IHT
W|18|0+1|0613-3111|304|IZR
W|18|1+1|0613-3101|305|MAR
W|18|2+1|0613-3109|305|MAA
W|18|4+2|0613-3102|306|MAR|L1
W|19|0+2|0613-2204|307|IHT|L1
W|19|2+1|0542-2201|216-Ac|MAH
W|19|4+1|0613-2207|304|IZR
W|19|5+1|0613-2205|228|RI
W|20|0+1|0541-2107|302|MMH
W|20|1+1|0613-2105|304|MMA
W|20|2+1|0613-2106|306|MMA
W|20|4+2|0613-2102|308|EK
W|21|1+1|0714-1204|308|IZR|L2
W|21|2+2|0613-1206|307|RA|L2
W|21|2+2|0613-1202|308|MHR|L1
W|21|5+1|0541-1207|303|MMH
W|22A|0+1|0613-1109|305|MHR
W|22A|1+1|0541-1107|302|MMH
W|22A|2+1|0223-1113|501|MEH
W|22A|4+1|0613-1103|305|MRK
W|22B|1+1|0613-1109|303|EK
W|22B|2+1|0223-1113|501|MEH
W|22B|5+1|0232-1111|305|INY
T|16|0+1|0619-4101|304|EK
T|16|1+1|0613-4109|303|SAH
T|16|2+1|0611-4103|302|EK
T|16|4+1|0619-4102|308|AR|L2
T|17|0+2|0612-3208|308|EH
T|17|2+1|0613-3205|305|MMA
T|18|0+1|0613-3105|302|MAA
T|18|2+2|0613-3102|306|MAR|L2
T|18|4+1|0613-3107|305|MRK
T|18|5+1|0613-3108|308|MRK|L1
T|18|5+1|0613-3104|307|MAR|L2
T|19|0+2|0613-2202|306|RA|L1
T|19|0+2|0613-2202|307|MHR|L2
T|19|2+1|0613-2203|303|IHT
T|19|4+1|0613-2205|228|RI
T|19|5+1|0541-2201|304|MMH
T|20|1+1|0714-2103|302|MRK
T|20|2+1|0311-2111|217-Ac|MJH
T|20|3+1|0613-2101|304|EK
T|21|0+1|0311-1209|228|MKH
T|21|1+1|0714-1203|304|IZR
T|21|2+1|0613-1201|304|MHR
T|21|4+1|0541-1207|304|MMH
T|21|5+1|0613-1205|305|RA
T|22A|0+1|0232-1111|305|INY
T|22A|1+1|0533-1105|216-Ad|MMR
T|22A|2+2|0613-1104|307|MAA|L2
T|22A|2+2|0611-1102|308|AR|L1
T|22A|4+1|0533-1106|217-Ad|AS,MMR
T|22A|5+1|0533-1106|217-Ad|AS,MMR
T|22B|0+1|0541-1107|303|MMH
T|22B|1+1|0613-1103|305|MMA
T|22B|2+1|0533-1105|216-Ad|MMR
T|22B|3+1|0533-1106|218-Ad|AS,MMR
`;

const DAY = { S: 'Sunday', M: 'Monday', T: 'Thursday', W: 'Wednesday' };

export const ENTRIES = RAW.trim().split('\n').map((line) => {
  const [d, b, ss, courseCode, room, teachers, labGroup = ''] = line.split('|');
  const [slot, span] = ss.split('+').map(Number);
  const batchCode = 'CSE ' + b.slice(0, 2);
  const section = b.length > 2 ? 'S' + b[2] : '';
  return { day: DAY[d], slot, span, batchCode, section, labGroup, courseCode, teachers: teachers.split(','), room };
});
