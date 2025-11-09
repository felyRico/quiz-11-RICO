import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'students.json');

const readStudents = () => {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const writeStudents = (students) => {
  fs.writeFileSync(filePath, JSON.stringify(students, null, 2));
};

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const students = readStudents();
    return res.status(200).json(students);
  }

  if (req.method === 'POST') {
    const students = readStudents();
    const newStudent = { id: Date.now().toString(), ...req.body };
    students.push(newStudent);
    writeStudents(students);
    return res.status(201).json(newStudent);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
